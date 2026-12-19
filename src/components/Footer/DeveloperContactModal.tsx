"use client";

import React, { useState } from "react";
import { Check, Copy, Mail, MessageCircle, Phone, Send, X } from "lucide-react";
import { siteConfig } from "@/config/site";

export function DeveloperContactFooterBlock() {
  const [modalOpen, setModalOpen] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [subject, setSubject] = useState("Inquiry regarding Eat N Treat website");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [sentNotice, setSentNotice] = useState(false);

  const waUrl = `https://wa.me/${siteConfig.developer.whatsappNumber}`;
  const telUrl = `tel:${siteConfig.developer.phoneNumber}`;
  const mailUrl = `mailto:${siteConfig.developer.email}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.developer.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSendMail = (e: React.FormEvent) => {
    e.preventDefault();
    const bodyLines = [
      senderName ? `From: ${senderName}` : "",
      "",
      message || "Hello K.Narendra,",
    ]
      .filter(Boolean)
      .join("\n");

    const mailtoUrl = `${mailUrl}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(bodyLines)}`;

    window.open(mailtoUrl, "_self");
    setSentNotice(true);
  };

  return (
    <>
      <div
        data-testid="developer-footer-credits"
        className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-white/[0.06] pt-3 text-center text-[11px] font-normal text-[#787878]"
      >
        <span>
          Developed by{" "}
          <span data-testid="developer-name" className="text-[#9a9a9a]">
            {siteConfig.developer.name}
          </span>
        </span>
        <span aria-hidden="true" className="text-white/15">
          •
        </span>
        <a
          href={telUrl}
          data-testid="developer-phone-link"
          className="inline-flex items-center gap-1 transition-colors hover:text-[#bdbdbd]"
        >
          <Phone className="h-2.5 w-2.5" />
          <span>{siteConfig.developer.phoneDisplay}</span>
        </a>
        <span aria-hidden="true" className="text-white/15">
          •
        </span>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="developer-whatsapp-link"
          className="inline-flex items-center gap-1 transition-colors hover:text-[#bdbdbd]"
        >
          <MessageCircle className="h-2.5 w-2.5" />
          <span>WhatsApp</span>
        </a>
        <span aria-hidden="true" className="text-white/15">
          •
        </span>
        <a
          href={mailUrl}
          data-testid="developer-email-link"
          className="inline-flex items-center gap-1 transition-colors hover:text-[#bdbdbd]"
        >
          <Mail className="h-2.5 w-2.5" />
          <span>{siteConfig.developer.email}</span>
        </a>
        <button
          type="button"
          onClick={() => {
            setSentNotice(false);
            setModalOpen(true);
          }}
          data-testid="developer-email-trigger"
          className="underline decoration-white/20 underline-offset-2 transition-colors hover:text-[#bdbdbd]"
        >
          (send message)
        </button>
      </div>

      {/* Developer Mail & Message Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Developer Contact Details"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#FFD400]/40 bg-[#111111] p-4 text-left shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD400]">
                  Developer Details
                </span>
                <h3 className="mt-1 font-display text-xl font-extrabold text-white">
                  {siteConfig.developer.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close developer contact modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#050505] text-[#BDBDBD] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Direct Phone & WhatsApp Quick Links */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <a
                href={telUrl}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#050505] px-3 font-mono text-xs font-semibold text-white hover:border-[#FFD400]"
              >
                <Phone className="h-3.5 w-3.5 text-[#FFD400]" />
                <span>{siteConfig.developer.phoneDisplay}</span>
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#050505] px-3 text-xs font-semibold text-white hover:border-[#25D366]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
                <span>WhatsApp</span>
              </a>
            </div>

            {/* Direct Email Card */}
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#050505] px-3.5 py-2.5">
              <a
                href={mailUrl}
                data-testid="developer-mailto-link"
                className="truncate font-mono text-xs font-bold text-[#FFD400] hover:underline"
              >
                {siteConfig.developer.email}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white hover:border-[#FFD400]"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Message Composer */}
            <form onSubmit={handleSendMail} className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="dev-msg-name"
                  className="mb-1 block text-xs font-bold text-[#BDBDBD]"
                >
                  Your Name
                </label>
                <input
                  id="dev-msg-name"
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Enter your name"
                  className="h-10 w-full rounded-xl border border-white/15 bg-[#050505] px-3 text-sm text-white focus:border-[#FFD400] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="dev-msg-subject"
                  className="mb-1 block text-xs font-bold text-[#BDBDBD]"
                >
                  Subject
                </label>
                <input
                  id="dev-msg-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="h-10 w-full rounded-xl border border-white/15 bg-[#050505] px-3 text-sm text-white focus:border-[#FFD400] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="dev-msg-body"
                  className="mb-1 block text-xs font-bold text-[#BDBDBD]"
                >
                  Message
                </label>
                <textarea
                  id="dev-msg-body"
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message to K.Narendra..."
                  className="w-full rounded-xl border border-white/15 bg-[#050505] p-3 text-sm text-white focus:border-[#FFD400] focus:outline-none"
                />
              </div>

              {sentNotice && (
                <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                  Your mail app was opened addressed to{" "}
                  <strong>{siteConfig.developer.email}</strong>. Press Send in
                  your mail client to deliver your message.
                </p>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[#FFD400] text-xs font-extrabold text-[#050505] hover:bg-[#FFC000]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Message via Email</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
