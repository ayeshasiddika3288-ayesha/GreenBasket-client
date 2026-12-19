"use client";

import {
  AlertCircle,
  Bot,
  RefreshCw,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { ApiClientError } from "@/services/apiClient";
import { askGroceryAssistantRequest } from "@/services/aiService";
import type { AiChatMessage, AiPreferences } from "@/types/ai";

const SUGGESTED_PROMPTS = [
  "Suggest affordable groceries",
  "Make a weekly shopping list",
  "Recommend fresh vegetables",
  "Suggest ingredients for dinner",
  "Explain kg, gram, and litre units",
] as const;

const MAX_HISTORY_SENT = 8;

export function GroceryAssistantView() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const [showPrefs, setShowPrefs] = useState(false);
  const [budget, setBudget] = useState("");
  const [householdSize, setHouseholdSize] = useState("");
  const [dietary, setDietary] = useState("");
  const [durationDays, setDurationDays] = useState("7");

  const msgCounterRef = useRef(0);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const buildPreferences = (): AiPreferences | undefined => {
    const prefs: AiPreferences = {};
    if (budget.trim() && Number(budget) > 0) prefs.budget = Number(budget);
    if (householdSize.trim() && Number(householdSize) >= 1) {
      prefs.householdSize = Number(householdSize);
    }
    if (dietary.trim()) prefs.dietary = dietary.trim();
    if (durationDays.trim() && Number(durationDays) >= 1) {
      prefs.durationDays = Number(durationDays);
    }
    return Object.keys(prefs).length > 0 ? prefs : undefined;
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (trimmed.length < 2 || sending) return;

    setLastError(null);
    setLastFailedPrompt(null);

    const historySnapshot = messages.slice(-MAX_HISTORY_SENT).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    msgCounterRef.current += 1;
    const userMsg: AiChatMessage = {
      id: `user-${msgCounterRef.current}`,
      role: "user",
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const res = await askGroceryAssistantRequest({
        message: trimmed,
        history: historySnapshot,
        preferences: buildPreferences(),
      });

      msgCounterRef.current += 1;
      const assistantMsg: AiChatMessage = {
        id: `ai-${msgCounterRef.current}`,
        role: "assistant",
        content:
          res.data?.reply ||
          "I could not generate a response right now. Please try again.",
        recommendations: res.data?.recommendations ?? [],
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : "Unable to reach the GreenBasket AI Assistant right now.";
      setLastError(msg);
      setLastFailedPrompt(trimmed);
      showToast(msg, "error");
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  };

  const handleClear = () => {
    setMessages([]);
    setLastError(null);
    setLastFailedPrompt(null);
  };

  if (authLoading) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-1 items-center justify-center px-4 py-16">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6">
        <div className="card border border-base-300 bg-base-100 p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Sparkles className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            GreenBasket AI Grocery Assistant
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-base-content/75 sm:text-base">
            Ask grocery questions, generate weekly shopping lists, get meal
            ingredient ideas, and receive live product recommendations grounded
            in our store catalog.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/login?redirect=%2Fassistant"
              className="btn btn-primary"
            >
              Sign In as Customer to Chat
            </Link>
            <Link href="/shop" className="btn btn-outline border-base-300">
              Browse Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (user?.role !== "customer") {
    return (
      <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6">
        <div className="card border border-base-300 bg-base-100 p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-warning/15 text-warning">
            <Bot className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold">Customer-Only Assistant</h1>
          <p className="mt-2 text-sm text-base-content/75">
            The GreenBasket Grocery Shopping Assistant is designed for Customer
            shopping workflows.
          </p>
          <div className="mt-6">
            <Link href="/dashboard" className="btn btn-primary btn-sm">
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
      {/* Assistant Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-base-300 bg-base-100 p-5 shadow-xs">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-content">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight sm:text-xl">
              GreenBasket Grocery Assistant
            </h1>
            <p className="text-xs text-base-content/65">
              Powered by Gemini • Recommendations verified against live store
              inventory
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-expanded={showPrefs}
            onClick={() => setShowPrefs((prev) => !prev)}
            className={`btn btn-sm gap-1.5 ${
              showPrefs
                ? "btn-primary btn-soft"
                : "btn-outline border-base-300"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Preferences
            {(budget.trim() || householdSize.trim() || dietary.trim()) && (
              <span className="badge badge-primary badge-xs font-bold">
                Set
              </span>
            )}
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-outline btn-error btn-sm gap-1.5"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Chat
            </button>
          )}
        </div>
      </div>

      {/* Optional Preferences Panel */}
      {showPrefs && (
        <div className="mb-4 grid grid-cols-1 gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="form-control">
            <span className="label pb-1">
              <span className="label-text text-xs font-semibold">
                Budget (৳ BDT)
              </span>
            </span>
            <input
              type="number"
              min={1}
              placeholder="e.g. 2500"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="input input-bordered input-sm"
            />
          </label>
          <label className="form-control">
            <span className="label pb-1">
              <span className="label-text text-xs font-semibold">
                Household Size
              </span>
            </span>
            <input
              type="number"
              min={1}
              max={20}
              placeholder="e.g. 4"
              value={householdSize}
              onChange={(e) => setHouseholdSize(e.target.value)}
              className="input input-bordered input-sm"
            />
          </label>
          <label className="form-control">
            <span className="label pb-1">
              <span className="label-text text-xs font-semibold">
                Dietary Preference
              </span>
            </span>
            <input
              type="text"
              maxLength={80}
              placeholder="e.g. vegetarian, low-oil"
              value={dietary}
              onChange={(e) => setDietary(e.target.value)}
              className="input input-bordered input-sm"
            />
          </label>
          <label className="form-control">
            <span className="label pb-1">
              <span className="label-text text-xs font-semibold">
                Duration (Days)
              </span>
            </span>
            <input
              type="number"
              min={1}
              max={30}
              value={durationDays}
              onChange={(e) => setDurationDays(e.target.value)}
              className="input input-bordered input-sm"
            />
          </label>
        </div>
      )}

      {/* Chat Surface */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-xs">
        <div className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Bot className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold">
                How can I help with your groceries today?
              </h2>
              <p className="mt-1 max-w-md text-sm text-base-content/70">
                Ask about fresh produce storage, weekly shopping plans, meal
                ingredients, unit conversions, or live product recommendations
                in English or Bangla.
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={sending}
                    onClick={() => void sendMessage(prompt)}
                    className="btn btn-outline btn-sm rounded-full border-base-300 text-xs font-medium hover:border-primary hover:bg-primary/10 hover:text-primary"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div
                  className={`flex items-start gap-3 ${
                    msg.role === "user" ? "flex-row-reverse" : ""
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      msg.role === "user"
                        ? "bg-primary text-primary-content"
                        : "bg-base-200 text-primary"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <UserIcon className="h-4 w-4" />
                    ) : (
                      <Bot className="h-4 w-4" />
                    )}
                  </span>

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap sm:max-w-[75%] ${
                      msg.role === "user"
                        ? "bg-primary text-primary-content"
                        : "border border-base-300 bg-base-200/70 text-base-content"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>

                {msg.role === "assistant" &&
                  (msg.recommendations && msg.recommendations.length > 0 ? (
                    <div className="pl-0 sm:pl-12">
                      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-primary">
                        Verified GreenBasket Recommendations (
                        {msg.recommendations.length})
                      </p>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {msg.recommendations.map((product) => (
                          <ProductCard
                            key={product.id}
                            product={product}
                            showAddToCart
                          />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="pl-0 sm:pl-12">
                      <Link
                        href="/shop"
                        className="btn btn-outline btn-xs border-base-300"
                      >
                        Browse All Groceries in Shop
                      </Link>
                    </div>
                  ))}
              </motion.div>
            ))
          )}

          {sending && (
            <div className="flex items-center gap-3 text-sm text-base-content/70">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-base-200 text-primary">
                <Bot className="h-4 w-4" />
              </span>
              <div className="flex items-center gap-2 rounded-2xl border border-base-300 bg-base-200/60 px-4 py-2.5">
                <span className="loading loading-dots loading-sm text-primary" />
                <span>Checking GreenBasket catalog &amp; preparing reply...</span>
              </div>
            </div>
          )}

          {lastError && (
            <div role="alert" className="alert alert-error text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span className="flex-1">{lastError}</span>
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={() => void sendMessage(lastFailedPrompt)}
                  className="btn btn-ghost btn-xs gap-1"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry
                </button>
              )}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-base-300 bg-base-200/40 p-3 sm:p-4"
        >
          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              maxLength={1000}
              disabled={sending}
              placeholder="Ask about fresh produce, weekly lists, meal ingredients, or units (Enter to send)..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="textarea textarea-bordered flex-1 resize-none bg-base-100 text-sm"
            />
            <button
              type="submit"
              disabled={sending || input.trim().length < 2}
              aria-label="Send message"
              className="btn btn-primary h-12 px-5 gap-2"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-base-content/55">
            <span>
              Assistant recommendations are validated against active store
              stock. Click Add or View Details on any product card to shop.
            </span>
            <span className="shrink-0 font-mono">{input.length}/1000</span>
          </div>
        </form>
      </div>
    </div>
  );
}
