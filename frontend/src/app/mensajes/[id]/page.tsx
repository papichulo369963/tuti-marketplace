"use client";

import React, { Suspense, use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, Send, ShieldCheck, Tag, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch, Product } from "@/lib/api";
import { calcAmounts, formatBsCard, formatBsExact } from "@/lib/format";

interface ChatMessage {
  id: string;
  sender: string;
  type: "text" | "offer";
  text?: string;
  offer_id?: string;
  amount_bob?: number;
  listed_price_bob?: number;
  status?: string;
  is_counter?: boolean;
  expires_in?: string;
  at: string;
}

interface ThreadDetail {
  id: string;
  product_id: string;
  product_title: string;
  product_image: string;
  listed_price_bob: number;
  agreed_price_bob: number | null;
  buyer_handle: string;
  seller_handle: string;
  order_id: string | null;
  paid: boolean;
  counteroffer_count: number;
  state_label: string;
  messages: ChatMessage[];
}

function ChatThreadContent({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const [thread, setThread] = useState<ThreadDetail | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [counterpart, setCounterpart] = useState<{ name: string; handle: string } | null>(null);
  const [text, setText] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [offerOpen, setOfferOpen] = useState(searchParams.get("offer") === "1");
  const [offerInput, setOfferInput] = useState("");
  const [counterTargetId, setCounterTargetId] = useState<string | null>(null);

  const loadThread = useCallback(async () => {
    const res = await apiFetch<{
      thread: ThreadDetail;
      product: Product;
      counterpart: { name: string; handle: string };
    }>(`/api/threads/${id}`);
    setThread(res.thread);
    setProduct(res.product);
    setCounterpart(res.counterpart);
    if (!offerInput && res.product) {
      setOfferInput(String(Math.round(res.product.price_bob * 0.9)));
    }
  }, [id, offerInput]);

  useEffect(() => {
    loadThread();
  }, [loadThread]);

  const currentHandle = "@alex.rivera";
  const isBuyer = thread?.buyer_handle === currentHandle;

  const handleSendText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !thread) return;
    setErrorMsg("");
    try {
      await apiFetch(`/api/threads/${thread.id}/messages`, {
        method: "POST",
        body: JSON.stringify({ text }),
      });
      setText("");
      await loadThread();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleSubmitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!thread) return;
    setErrorMsg("");
    const amt = Number(offerInput);
    try {
      if (counterTargetId) {
        await apiFetch(`/api/threads/${thread.id}/offers/${counterTargetId}/respond`, {
          method: "POST",
          body: JSON.stringify({ action: "counter", counter_amount_bob: amt }),
        });
      } else {
        await apiFetch(`/api/threads/${thread.id}/offers`, {
          method: "POST",
          body: JSON.stringify({ amount_bob: amt }),
        });
      }
      setOfferOpen(false);
      setCounterTargetId(null);
      await loadThread();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleOfferAction = async (offerId: string, action: "accept" | "reject") => {
    if (!thread) return;
    setErrorMsg("");
    try {
      await apiFetch(`/api/threads/${thread.id}/offers/${offerId}/respond`, {
        method: "POST",
        body: JSON.stringify({ action }),
      });
      await loadThread();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const offerAmountNum = Number(offerInput) || 0;
  const liveCalc = calcAmounts(offerAmountNum, 0);

  return (
    <AppShell
      title={counterpart?.name || "Chat"}
      backHref="/mensajes"
      hideBottomNav
      rightAction={
        thread && (
          <Link href={`/producto/${thread.product_id}`} className="text-xs font-semibold text-primary">
            Ver producto
          </Link>
        )
      }
    >
      <div className="max-w-3xl mx-auto flex flex-col gap-3">
        {/* Product Sticky Summary */}
        {thread && (
          <div className="bg-surface-container-lowest rounded-md border border-outline-variant p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={thread.product_image}
                alt={thread.product_title}
                className="w-12 h-12 rounded object-cover border border-outline-variant shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-on-surface truncate">{thread.product_title}</p>
                <div className="flex items-center gap-2 text-xs">
                  {thread.agreed_price_bob ? (
                    <>
                      <span className="font-bold text-tertiary">
                        Precio acordado {formatBsCard(thread.agreed_price_bob)}
                      </span>
                      <span className="line-through text-on-surface-variant">
                        {formatBsCard(thread.listed_price_bob)}
                      </span>
                    </>
                  ) : (
                    <span className="font-bold text-on-surface">{formatBsCard(thread.listed_price_bob)}</span>
                  )}
                </div>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-secondary-container text-on-secondary-container shrink-0">
              {thread.state_label}
            </span>
          </div>
        )}

        {/* Safety / Paid Banner (Fix Spec 6.2) */}
        {thread?.paid ? (
          <div className="p-2.5 rounded-md bg-tertiary-container text-white text-xs font-semibold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            Pedido pagado. Ya pueden coordinar la entrega.
          </div>
        ) : (
          <div className="p-2.5 rounded-md bg-secondary-container text-on-secondary-container text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Pagos fuera de TUTI no están protegidos. Usa &apos;Hacer oferta&apos; para que el precio quede protegido.
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-md bg-error-container text-on-error-container text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Messages Thread */}
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 space-y-3 min-h-[340px]">
          {thread?.messages.map((m) => {
            const mine = m.sender === currentHandle;
            if (m.type === "offer") {
              const offerAmt = m.amount_bob || 0;
              const calc = calcAmounts(offerAmt, 0);
              const isPending = m.status === "Pendiente";
              const isAccepted = m.status === "Aceptada";

              return (
                <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div className="w-full max-w-xs rounded-xl border border-outline-variant bg-surface-container-low p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-on-surface-variant">
                        {m.is_counter ? "Contraoferta" : "Oferta"} · {m.sender}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-secondary-container text-on-secondary-container">
                        {m.status}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-xl font-bold text-on-surface">
                        {formatBsCard(offerAmt)}
                      </span>
                      {m.listed_price_bob && (
                        <span className="text-xs line-through text-on-surface-variant">
                          {formatBsCard(m.listed_price_bob)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-on-surface-variant">
                      {isBuyer
                        ? `Pagarías ${formatBsExact(calc.buyerPaysBob)} (incluye 0,5%)`
                        : `Recibirías ${formatBsExact(calc.sellerGetsBob)} (precio menos 0,5%)`}
                    </p>
                    <p className="text-xs text-on-surface-variant">{m.expires_in} · {m.at}</p>

                    {isPending && !mine && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => handleOfferAction(m.offer_id!, "accept")}
                          className="btn-tertiary px-3 py-1.5 text-xs font-semibold"
                        >
                          Aceptar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCounterTargetId(m.offer_id!);
                            setOfferInput(String(Math.round(offerAmt + 10)));
                            setOfferOpen(true);
                          }}
                          className="btn-outline px-3 py-1.5 text-xs font-semibold"
                        >
                          Contraofertar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOfferAction(m.offer_id!, "reject")}
                          className="btn-outline px-3 py-1.5 text-xs font-semibold text-error"
                        >
                          Rechazar
                        </button>
                      </div>
                    )}

                    {isAccepted && isBuyer && (
                      <Link
                        href={`/checkout/${thread.product_id}?agreed=${offerAmt}`}
                        className="btn-primary block w-full py-2 text-center text-xs font-semibold"
                      >
                        Pagar {formatBsExact(calc.buyerPaysBob)}
                      </Link>
                    )}
                  </div>
                </div>
              );
            }

            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-sm ${
                    mine
                      ? "bg-primary text-white rounded-br-sm"
                      : "bg-surface-container text-on-surface rounded-bl-sm"
                  }`}
                >
                  <p>{m.text}</p>
                  <p className={`text-[11px] mt-1 ${mine ? "text-white/80" : "text-on-surface-variant"}`}>{m.at}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Chips + Input */}
        {!thread?.paid && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {["¿Sigue disponible?", "¿Tiene detalles?", "¿Dónde se entrega?"].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setText(q)}
                className="px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant text-xs font-semibold whitespace-nowrap"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSendText} className="flex items-center gap-2">
          {product?.accepts_offers && !thread?.paid && isBuyer && (
            <button
              type="button"
              onClick={() => {
                setCounterTargetId(null);
                setOfferOpen(true);
              }}
              className="btn-outline h-11 px-3.5 text-xs font-semibold inline-flex items-center gap-1 shrink-0"
            >
              <Tag className="w-4 h-4 text-primary" /> Hacer oferta
            </button>
          )}
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Escribe un mensaje..."
            className="flex-1 h-11 px-4 rounded-full bg-surface-container-lowest border border-outline-variant text-sm focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            aria-label="Enviar mensaje"
            className="btn-primary w-11 h-11 flex items-center justify-center shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Offer Composer Sheet (Fix Spec 6.2) */}
      {offerOpen && product && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleSubmitOffer}
            className="bg-surface-container-lowest w-full sm:max-w-md rounded-t-xl sm:rounded-xl border border-outline-variant p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg">
                {counterTargetId ? "Enviar contraoferta" : "Hacer oferta"}
              </h2>
              <button
                type="button"
                onClick={() => setOfferOpen(false)}
                aria-label="Cerrar"
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Tu monto en Bs (precio publicado: {formatBsCard(product.price_bob)})
              </label>
              <input
                type="number"
                min={Math.ceil(product.price_bob * 0.5)}
                max={product.price_bob - 1}
                value={offerInput}
                onChange={(e) => setOfferInput(e.target.value)}
                className="w-full h-12 px-4 rounded-md border border-outline-variant font-display text-2xl font-bold"
              />
            </div>

            <div className="flex gap-2">
              {[0.95, 0.9, 0.85].map((mult, i) => {
                const label = ["-5%", "-10%", "-15%"][i];
                const val = Math.round(product.price_bob * mult);
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setOfferInput(String(val))}
                    className="flex-1 py-2 rounded-full bg-surface-container text-xs font-semibold hover:bg-surface-container-high"
                  >
                    {label} ({formatBsCard(val)})
                  </button>
                );
              })}
            </div>

            <p className="text-xs font-semibold text-tertiary bg-surface-container-low p-3 rounded-md">
              {counterTargetId
                ? `Recibirías ${formatBsExact(liveCalc.sellerGetsBob)} (precio menos 0,5%)`
                : `Pagarías ${formatBsExact(liveCalc.buyerPaysBob)} (incluye 0,5%)`}
            </p>

            <button type="submit" className="btn-primary w-full py-3 text-sm font-semibold">
              {counterTargetId ? "Enviar contraoferta" : "Enviar oferta"}
            </button>
          </form>
        </div>
      )}
    </AppShell>
  );
}

export default function ChatThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense fallback={<div className="p-8 text-sm">Cargando conversación...</div>}>
      <ChatThreadContent id={id} />
    </Suspense>
  );
}
