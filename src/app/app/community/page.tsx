"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, MessageCircle, Send, Sparkles, Star, Award, ShieldCheck, Coins, Users } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { moderateText } from "@/lib/ai/moderation";
import { canAwardNudgeConversion } from "@/lib/domain/nudges";
import { formatDateISO } from "@/lib/sim/clock";
import { Button, Card, Chip, Avatar, Tabs } from "@/components/ui/primitives";
import { VoiceInputButton } from "@/components/ui/VoiceInputButton";
import { PaymentCheckoutModal } from "@/components/ui/PaymentCheckoutModal";
import { cn, formatINR, uid } from "@/lib/utils";
import restaurantsData from "@/data/seed/restaurants.json";
import type { ActiveOrder, Restaurant, WallPost } from "@/lib/domain/types";

const restaurants = restaurantsData as Restaurant[];

export default function CommunityPage() {
  const router = useRouter();
  const personaId = useAppStore((s) => s.currentPersonaId);
  const students = useAppStore((s) => s.students);
  const clockIso = useAppStore((s) => s.clockIso);
  const pools = useAppStore((s) => s.pools);
  const coinTxs = useAppStore((s) => s.coinTxs);
  const wallPosts = useAppStore((s) => s.wallPosts);
  const addWallPost = useAppStore((s) => s.addWallPost);
  const toggleWallLike = useAppStore((s) => s.toggleWallLike);
  const voteWallPoll = useAppStore((s) => s.voteWallPoll);
  const addWallComment = useAppStore((s) => s.addWallComment);
  const recordNudgeConversion = useAppStore((s) => s.recordNudgeConversion);
  const placeOrder = useAppStore((s) => s.placeOrder);
  const showToast = useAppStore((s) => s.showToast);

  const me = students.find((s) => s.id === personaId) ?? students[0];
  const [newText, setNewText] = useState("");
  const [isPoll, setIsPoll] = useState(false);
  const [pollOptA, setPollOptA] = useState("Melrose Biryani Pool");
  const [pollOptB, setPollOptB] = useState("Pizza Pronto Squad");
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [activeCommentPost, setActiveCommentPost] = useState<string | null>(null);
  const [reorderPost, setReorderPost] = useState<WallPost | null>(null);

  const handlePost = () => {
    const trimmed = newText.trim();
    if (!trimmed) return;
    const mod = moderateText(trimmed);
    if (!mod.allowed) {
      showToast({ title: "Blocked by moderation", subtitle: mod.reason, tone: "dark" });
      return;
    }
    addWallPost({
      id: uid("wp"),
      authorId: me.id,
      authorName: me.name,
      authorDept: me.dept,
      type: isPoll ? "poll" : "post",
      content: trimmed,
      pollOptions: isPoll
        ? [
            { id: uid("po"), label: pollOptA.trim() || "Option A", votes: [me.id] },
            { id: uid("po"), label: pollOptB.trim() || "Option B", votes: [] },
          ]
        : undefined,
      likes: [],
      comments: [],
      ts: clockIso,
    });
    setNewText("");
    setIsPoll(false);
    showToast({ title: isPoll ? "Poll live on Campus Wall!" : "Posted to Campus Wall!", tone: "orange" });
  };

  const handleReorderFromCard = (postId: string) => {
    const post = wallPosts.find((p) => p.id === postId);
    if (!post?.reorderMeta) return;
    setReorderPost(post);
  };

  const finalizeReorder = (post: WallPost) => {
    if (!post.reorderMeta) return;
    const rest = restaurants.find((r) => r.id === post.reorderMeta!.restaurantId);
    const check = canAwardNudgeConversion({
      txs: coinTxs,
      raterId: post.reorderMeta.raterId,
      buyerId: me.id,
      datePrefix: formatDateISO(clockIso),
      post,
      restaurantBadFlag: rest?.badDeliveryFlag,
    });
    const order: ActiveOrder = {
      id: uid("ord_nudge"),
      studentId: me.id,
      restaurantId: post.reorderMeta.restaurantId,
      restaurantName: post.reorderMeta.restaurantName,
      items: [
        {
          itemId: post.reorderMeta.itemId,
          name: post.reorderMeta.itemName,
          qty: 1,
          price: post.reorderMeta.price,
        },
      ],
      subtotal: post.reorderMeta.price,
      deliveryFee: 0,
      platformFee: 0,
      tax: 0,
      discount: 0,
      coinsUsed: 0,
      total: post.reorderMeta.price,
      status: "placed",
      etaMin: 22,
      placedAt: clockIso,
    };
    placeOrder(order, 0);
    recordNudgeConversion(post.id, me.id, check.allowed ? check.coins : 0, post.reorderMeta.raterId);
    showToast({
      title: `Paid & reordered ${post.reorderMeta.itemName}!`,
      subtitle: check.allowed
        ? `Credited +${check.coins} Coins to ${post.authorName.split(" ")[0]} for the 5★ tip!`
        : check.reason,
      tone: "green",
    });
  };

  return (
    <div className="px-3.5 py-3 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-black text-[#1B1E24]">Campus Community</h1>
          <div className="text-[10.5px] text-[#158A5E] font-bold flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> Verified college IDs · AI moderated
          </div>
        </div>
      </div>

      {/* Section Navigation */}
      <Tabs
        active="wall"
        onChange={(id) => {
          if (id === "vibe") router.push("/app/vibe");
          if (id === "clubs") router.push("/app/clubs");
        }}
        items={[
          { id: "wall", label: "Wall" },
          { id: "vibe", label: "Vibe Match" },
          { id: "clubs", label: "ClubSync" },
        ]}
      />

      {/* Composer */}
      <Card className="p-3 space-y-2">
        <div className="flex items-start gap-2">
          <textarea
            rows={2}
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder={
              isPoll
                ? "Ask your hostel a question…"
                : `Share a food spot, mess rant or late-night gem, ${me.firstName}…`
            }
            className="flex-1 text-xs p-2 rounded-xl bg-[#F5F6F8] border border-[#E9E9EB] outline-none focus:border-[#FC8019]"
          />
          <VoiceInputButton
            sampleFallback="Late night momos near Gate 2 are unbeatable tonight!"
            onTranscript={(t) => setNewText((prev) => (prev ? `${prev} ${t}` : t))}
          />
        </div>
        {isPoll && (
          <div className="grid grid-cols-2 gap-1.5">
            <input
              value={pollOptA}
              onChange={(e) => setPollOptA(e.target.value)}
              placeholder="Option 1"
              className="px-2.5 py-1.5 rounded-lg border border-[#E9E9EB] bg-[#F5F6F8] text-[11px] font-bold"
            />
            <input
              value={pollOptB}
              onChange={(e) => setPollOptB(e.target.value)}
              placeholder="Option 2"
              className="px-2.5 py-1.5 rounded-lg border border-[#E9E9EB] bg-[#F5F6F8] text-[11px] font-bold"
            />
          </div>
        )}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsPoll(false)}
              className={cn(
                "px-2.5 py-1 rounded-full text-[10px] font-black border cursor-pointer",
                !isPoll ? "bg-[#1B1E24] text-white border-[#1B1E24]" : "bg-[#F5F6F8] text-[#686B78] border-[#E9E9EB]"
              )}
            >
              Post
            </button>
            <button
              type="button"
              onClick={() => setIsPoll(true)}
              className={cn(
                "px-2.5 py-1 rounded-full text-[10px] font-black border cursor-pointer",
                isPoll ? "bg-[#4F46E5] text-white border-[#4F46E5]" : "bg-[#F5F6F8] text-[#686B78] border-[#E9E9EB]"
              )}
            >
              Poll
            </button>
          </div>
          <Button variant="primary" size="sm" onClick={handlePost}>
            <Send className="w-3 h-3" /> {isPoll ? "Launch Poll" : "Post"}
          </Button>
        </div>
      </Card>

      {/* Feed */}
      <div className="space-y-3">
        {wallPosts.map((post) => {
          const liked = post.likes.includes(me.id);
          const author = students.find((s) => s.id === post.authorId);
          const isFriend = post.authorId === me.id || Boolean(author?.friends.includes(me.id) || me.friends.includes(post.authorId));
          const displayName = post.type === "reorder_card" && !isFriend ? "A verified student" : post.authorName;
          const livePool = post.reorderMeta
            ? pools.find((p) => p.status === "open" && p.restaurantId === post.reorderMeta!.restaurantId)
            : undefined;

          return (
            <Card key={post.id} className="p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Avatar initials={author?.initials ?? "CS"} color={author?.avatarColor ?? "#64748B"} size="sm" />
                  <div>
                    <div className="text-xs font-extrabold text-[#1B1E24]">{displayName}</div>
                    <div className="text-[10px] text-[#686B78]">{post.authorDept} · Verified</div>
                  </div>
                </div>
                {post.type === "reorder_card" && (
                  <Chip tone="orange"><Star className="w-2.5 h-2.5 fill-current" /> 5★ Nudge</Chip>
                )}
                {post.type === "poll" && <Chip tone="indigo">Campus Poll</Chip>}
              </div>

              <p className="text-xs text-[#1B1E24] leading-relaxed">{post.content}</p>

              {/* Poll Options */}
              {post.type === "poll" && post.pollOptions && (
                <div className="space-y-1.5">
                  {(() => {
                    const totalVotes = Math.max(1, post.pollOptions.reduce((s, o) => s + o.votes.length, 0));
                    return post.pollOptions.map((o) => {
                      const pct = Math.round((o.votes.length / totalVotes) * 100);
                      const picked = o.votes.includes(me.id);
                      return (
                        <button
                          key={o.id}
                          onClick={() => voteWallPoll(post.id, o.id, me.id)}
                          className={cn(
                            "w-full relative overflow-hidden rounded-xl border p-2 text-left text-xs font-bold cursor-pointer",
                            picked ? "border-[#FC8019]" : "border-[#E9E9EB]"
                          )}
                        >
                          <div
                            className="absolute inset-y-0 left-0 bg-[#FFF5EC] transition-all"
                            style={{ width: `${pct}%` }}
                          />
                          <div className="relative flex justify-between">
                            <span>{o.label}</span>
                            <span className="text-[#E46F0E]">{pct}% ({o.votes.length})</span>
                          </div>
                        </button>
                      );
                    });
                  })()}
                </div>
              )}

              {/* 5★ Peer Reorder Card */}
              {post.type === "reorder_card" && post.reorderMeta && (
                <div className="p-2.5 rounded-xl bg-[#FFF5EC] border border-[#FFD8B5] space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-extrabold text-[#1B1E24]">{post.reorderMeta.itemName}</div>
                      <div className="text-[10px] text-[#686B78]">
                        {post.reorderMeta.restaurantName} · Rated {post.reorderMeta.rating}★ by {post.reorderMeta.orderCountCampus} peers
                      </div>
                    </div>
                    <span className="text-xs font-black text-[#1B1E24]">{formatINR(post.reorderMeta.price)}</span>
                  </div>
                  <div className="flex gap-1.5">
                    <Button variant="primary" size="sm" className="flex-1" onClick={() => handleReorderFromCard(post.id)}>
                      <Coins className="w-3 h-3" /> 1-Tap Reorder (Rater +5 Coins)
                    </Button>
                    {livePool && (
                      <Link
                        href={`/app/pool/${livePool.id}`}
                        className="px-2.5 py-1.5 rounded-xl bg-[#1BA672] text-white text-[10.5px] font-bold inline-flex items-center"
                      >
                        Join Pool!
                      </Link>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-4 pt-1 border-t border-[#E9E9EB]">
                <button
                  onClick={() => toggleWallLike(post.id, me.id)}
                  className={cn(
                    "inline-flex items-center gap-1 text-xs font-bold cursor-pointer",
                    liked ? "text-[#E23744]" : "text-[#686B78]"
                  )}
                >
                  <Heart className={cn("w-3.5 h-3.5", liked && "fill-current")} /> {post.likes.length}
                </button>
                <button
                  onClick={() => setActiveCommentPost(activeCommentPost === post.id ? null : post.id)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#686B78] cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> {post.comments.length}
                </button>
              </div>

              {activeCommentPost === post.id && (
                <div className="space-y-1.5 pt-1">
                  {post.comments.map((c) => (
                    <div key={c.id} className="text-[11px] bg-[#F5F6F8] rounded-lg px-2.5 py-1.5">
                      <strong>{c.authorName}:</strong> {c.text}
                    </div>
                  ))}
                  <div className="flex gap-1.5">
                    <input
                      value={commentText[post.id] ?? ""}
                      onChange={(e) => setCommentText((prev) => ({ ...prev, [post.id]: e.target.value }))}
                      placeholder="Add a comment…"
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#E9E9EB] text-[11px] bg-white"
                    />
                    <Button
                      variant="dark"
                      size="sm"
                      onClick={() => {
                        const txt = (commentText[post.id] ?? "").trim();
                        if (!txt) return;
                        addWallComment(post.id, me.firstName, txt);
                        setCommentText((prev) => ({ ...prev, [post.id]: "" }));
                      }}
                    >
                      Send
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Quick jump to Vibe & ClubSync */}
      <div className="grid grid-cols-2 gap-2">
        <Link href="/app/vibe" className="block">
          <Card className="p-3 bg-[#EEF2FF] border-[#C7D2FE]">
            <Sparkles className="w-4 h-4 text-[#4F46E5] mb-1" />
            <div className="text-xs font-extrabold text-[#1B1E24]">Find Your Vibe Squad</div>
            <div className="text-[10px] text-[#4338CA]">Quiz → Persona → Dinner</div>
          </Card>
        </Link>
        <Link href="/app/clubs" className="block">
          <Card className="p-3 bg-[#E9F9F1] border-[#B7EBCE]">
            <Award className="w-4 h-4 text-[#1BA672] mb-1" />
            <div className="text-xs font-extrabold text-[#1B1E24]">ClubSync Sponsors</div>
            <div className="text-[10px] text-[#158A5E]">
              <Users className="w-2.5 h-2.5 inline" /> Funded club meals
            </div>
          </Card>
        </Link>
      </div>

      {reorderPost?.reorderMeta && (
        <PaymentCheckoutModal
          open={Boolean(reorderPost)}
          onClose={() => setReorderPost(null)}
          studentId={me.id}
          amountInr={reorderPost.reorderMeta.price}
          description={`5★ Reorder: ${reorderPost.reorderMeta.itemName} · ${reorderPost.reorderMeta.restaurantName}`}
          refType="wall"
          refId={reorderPost.id}
          onSuccess={() => finalizeReorder(reorderPost)}
        />
      )}
    </div>
  );
}
