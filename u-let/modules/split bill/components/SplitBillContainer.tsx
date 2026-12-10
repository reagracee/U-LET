"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Download, Plus, X } from "lucide-react";
import {
  SplitBillFundingSource,
  SplitBillItem,
  SplitBillReceiptData,
  SplitBillSourceId,
  SplitBillUserRef,
  SplitBillView,
} from "../types";
import { UletLoader } from "@/components/brand";
import { readClientSession } from "@/lib/client-session";
import {
  allExternalMembersPaid,
  isCreatorOfBill,
  isPayableByUser,
  getCurrentMember,
} from "../utils/formatters";
import { SplitBillMainMenu } from "./SplitBillMainMenu";
import { SplitBillManageAndHistory } from "./SplitBillManageAndHistory";
import {
  SplitBillCreateForm,
  SplitBillFormDraft,
} from "./SplitBillCreateForm";
import {
  SelectedSplitMember,
  SplitBillAddMembers,
} from "./SplitBillAddMembers";
import {
  SplitBillConfirmCancel,
  SplitBillDetailView,
} from "./SplitBillDetailView";
import {
  SplitBillPinStep,
  SplitBillReceiptStep,
  SplitBillSourceStep,
  triggerSplitBillReceiptDownload,
} from "./SplitBillPayFlow";

interface SplitBillContainerProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

const BLANK_DRAFT: SplitBillFormDraft = {
  image: "",
  name: "",
  total: "",
  category: "",
  note: "",
};

export const SplitBillContainer: React.FC<SplitBillContainerProps> = ({
  isOpen = true,
  onClose,
  onSuccess,
}) => {
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);

  const [userId, setUserId] = useState<string>("user-demo-id");
  const [currentUser, setCurrentUser] = useState<SplitBillUserRef & { isDemo: boolean }>({
    id: "",
    name: "",
    phone: "",
    isDemo: false,
  });

  const [bills, setBills] = useState<SplitBillItem[]>([]);
  const [sources, setSources] = useState<SplitBillFundingSource[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [view, setView] = useState<SplitBillView>("home");
  const [manageTab, setManageTab] = useState<"created" | "received">("created");
  const [historyTab, setHistoryTab] = useState<"created" | "received">("created");
  const [detailReturn, setDetailReturn] = useState<{
    view: "manage" | "history";
    tab: "created" | "received";
  }>({ view: "manage", tab: "created" });

  const [selectedBillId, setSelectedBillId] = useState<string | null>(null);
  const [paymentBillId, setPaymentBillId] = useState<string | null>(null);
  const [selectedSourceId, setSelectedSourceId] = useState<SplitBillSourceId | "">("");
  const [pin, setPin] = useState<string>("");
  const [simulateFail, setSimulateFail] = useState<boolean>(false);
  const [lastReceipt, setLastReceipt] = useState<SplitBillReceiptData | null>(null);

  const [draft, setDraft] = useState<SplitBillFormDraft>(BLANK_DRAFT);
  const [selectedMembers, setSelectedMembers] = useState<SelectedSplitMember[]>([]);
  const [allocations, setAllocations] = useState<Record<string, string>>({});

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const loadData = useCallback(async (uid: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/split-bill?userId=${encodeURIComponent(uid)}`);
      const json = await res.json();
      if (json.success && json.data) {
        setCurrentUser(json.data.user);
        setBills(json.data.bills || []);
        setSources(json.data.sources || []);
      }
    } catch (err) {
      console.error("Gagal memuat Split Bill:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      const session = readClientSession();
      const uid = session.userId || "user-demo-id";
      if (session.nama || session.nomorHp) {
        setCurrentUser((prev) => ({
          ...prev,
          id: uid,
          name: session.nama || prev.name,
          phone: session.nomorHp || prev.phone,
        }));
      }
      setUserId(uid);
      void loadData(uid);

      if (typeof window !== "undefined") {
        const sp = new URLSearchParams(window.location.search);
        const qView = sp.get("view");
        const qTab = sp.get("tab");
        if (qView === "manage") {
          setView("manage");
          if (qTab === "received" || qTab === "created") {
            setManageTab(qTab);
          }
        } else if (qView === "history") {
          setView("history");
          if (qTab === "received" || qTab === "created") {
            setHistoryTab(qTab);
          }
        }
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [isOpen, loadData]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [view]);

  if (!isOpen) return null;

  const handleClose = () => {
    if (onClose) onClose();
    else router.push("/dashboard");
  };

  const selectedBill = bills.find((b) => b.id === selectedBillId) || null;
  const paymentBill = bills.find((b) => b.id === paymentBillId) || null;
  const dueForPayment = getCurrentMember(paymentBill, currentUser.id)?.share || 0;

  const activeCreatedCount = bills.filter(
    (b) =>
      isCreatorOfBill(b, currentUser.id) &&
      b.status === "ACTIVE" &&
      !allExternalMembersPaid(b)
  ).length;
  const pendingReceivedCount = bills.filter((b) => {
    if (isCreatorOfBill(b, currentUser.id) || b.status !== "ACTIVE") return false;
    const own = getCurrentMember(b, currentUser.id);
    return !!own && !own.paid && !own.refunded;
  }).length;

  // Draft allocation checks
  const draftTotalNum = Number(draft.total.replace(/\D/g, "")) || 0;
  const allocatedSum = selectedMembers.reduce(
    (sum, m) => sum + (Number(allocations[m.id] || 0) || 0),
    0
  );
  const isDraftAllocationValid =
    draftTotalNum > 0 &&
    selectedMembers.length >= 2 &&
    draftTotalNum >= selectedMembers.length &&
    selectedMembers.every((m) => Number(allocations[m.id] || 0) >= 1) &&
    allocatedSum === draftTotalNum;

  const startCreate = () => {
    setDraft(BLANK_DRAFT);
    setSelectedMembers([
      {
        id: currentUser.id,
        name: currentUser.name,
        phone: currentUser.phone,
        isCreator: true,
        addMethod: "CREATOR_SELF",
      },
    ]);
    setAllocations({});
    setView("create-form");
  };

  const handleNextMembers = () => {
    if (!draft.name.trim()) {
      showToast("Nama Split Bill wajib diisi.");
      return;
    }
    if (draftTotalNum <= 0) {
      showToast("Masukkan total Split Bill lebih dari Rp0.");
      return;
    }
    if (!draft.category) {
      showToast("Pilih kategori transaksi terlebih dahulu.");
      return;
    }
    setSelectedMembers((prev) =>
      prev.some((m) => m.id === currentUser.id)
        ? prev
        : [
            {
              id: currentUser.id,
              name: currentUser.name,
              phone: currentUser.phone,
              isCreator: true,
              addMethod: "CREATOR_SELF",
            },
            ...prev,
          ]
    );
    setView("create-members");
  };

  const handleCreateBill = async () => {
    if (selectedMembers.length < 2) {
      showToast("Tambahkan minimal satu anggota selain pembuat.");
      return;
    }
    if (!isDraftAllocationValid) {
      showToast("Pastikan total alokasi sama persis dengan total Split Bill.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/split-bill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          title: draft.name.trim(),
          total: draftTotalNum,
          category: draft.category,
          note: draft.note.trim(),
          image: draft.image,
          members: selectedMembers.map((m) => ({
            userId: m.id,
            addMethod: m.addMethod,
            share: Number(allocations[m.id] || 0),
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal membuat Split Bill.");
      }
      const created: SplitBillItem = json.data;
      setBills((prev) => [created, ...prev]);
      setSelectedBillId(created.id);
      setDetailReturn({ view: "manage", tab: "created" });
      setView("created-summary");
      showToast("Split Bill berhasil dibuat.");
      if (onSuccess) onSuccess();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Gagal membuat Split Bill.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenDetail = (
    billId: string,
    fromView: "manage" | "history" = view === "history" ? "history" : "manage",
    fromTab: "created" | "received" = view === "history" ? historyTab : manageTab
  ) => {
    setSelectedBillId(billId);
    setDetailReturn({ view: fromView, tab: fromTab });
    setView("detail");
  };

  const handleStartPayment = (billId: string) => {
    const bill = bills.find((b) => b.id === billId) || null;
    if (!isPayableByUser(bill, currentUser.id)) return;
    setPaymentBillId(billId);
    setSelectedSourceId("");
    setPin("");
    setSimulateFail(false);
    setView("payment-source");
  };

  const handleConfirmPayment = async () => {
    if (!paymentBill || !selectedSourceId) {
      showToast("Pilih sumber dana terlebih dahulu.");
      return;
    }
    if (pin.length !== 6) {
      showToast("Masukkan 6 digit PIN transaksi.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/split-bill/${paymentBill.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "pay",
          userId: currentUser.id,
          sourceId: selectedSourceId,
          pin,
          simulateFailure: simulateFail,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "PIN tidak sesuai. Coba lagi.");
      }

      const { receipt, bill } = json.data as {
        receipt: SplitBillReceiptData;
        bill: SplitBillItem;
      };
      setBills((prev) => prev.map((b) => (b.id === bill.id ? bill : b)));
      if (receipt.success) {
        await loadData(userId);
        if (onSuccess) onSuccess();
      }
      setLastReceipt(receipt);
      setPin("");
      setSimulateFail(false);
      setView("receipt");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "PIN tidak sesuai. Coba lagi.");
      setPin("");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!selectedBill) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/split-bill/${selectedBill.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "cancel",
          userId: currentUser.id,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal membatalkan Split Bill.");
      }
      await loadData(userId);
      setManageTab("created");
      setView("manage");
      showToast("Split Bill dibatalkan.");
      if (onSuccess) onSuccess();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Gagal membatalkan Split Bill.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const goBack = () => {
    switch (view) {
      case "manage":
      case "history":
        setView("home");
        break;
      case "create-form":
        setDraft(BLANK_DRAFT);
        setView("home");
        break;
      case "create-members":
        setView("create-form");
        break;
      case "detail":
        setView(detailReturn.view);
        if (detailReturn.view === "manage") setManageTab(detailReturn.tab);
        else setHistoryTab(detailReturn.tab);
        break;
      case "payment-source":
        if (paymentBillId) {
          setSelectedBillId(paymentBillId);
          setDetailReturn({ view: "manage", tab: "received" });
          setView("detail");
        } else {
          setView("manage");
        }
        break;
      case "pin":
        setPin("");
        setSimulateFail(false);
        setView("payment-source");
        break;
      case "confirm-cancel":
        setManageTab("created");
        setView("manage");
        break;
      default:
        setView("home");
    }
  };

  const showBack = !["home", "created-summary", "receipt"].includes(view);
  const selectedSourceObj = sources.find((s) => s.id === selectedSourceId);
  const canContinuePayment =
    !!selectedSourceObj && !!paymentBill && selectedSourceObj.balance >= dueForPayment;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#072617]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Split Bill U-LET"
    >
      <section className="relative w-full max-w-[780px] max-h-[92dvh] bg-white rounded-[22px] shadow-2xl border border-[#dce8df] flex flex-col overflow-hidden animate-scaleUp">
        {/* Top Fixed Header (64px) */}
        <header className="h-16 px-4 sm:px-6 border-b border-[#eaf1ec] flex items-center justify-between shrink-0 bg-white">
          <div className="w-24 flex items-center">
            {showBack && (
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f3f8f2] hover:bg-[#e7f3e4] text-xs font-extrabold text-[#1c5c39] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </button>
            )}
          </div>

          <span className="font-heading font-extrabold text-base sm:text-lg text-[#022f3a]">
            Split Bill
          </span>

          <div className="w-24 flex justify-end">
            <button
              type="button"
              onClick={handleClose}
              aria-label="Tutup Split Bill"
              className="w-9 h-9 rounded-xl bg-[#f4f7f5] hover:bg-[#e8eeea] text-[#3a5458] grid place-items-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 bg-white"
        >
          {isLoading && bills.length === 0 && view === "home" ? (
            <div className="py-16 flex items-center justify-center">
              <UletLoader size="lg" label="Memuat layanan Split Bill..." />
            </div>
          ) : view === "home" ? (
            <SplitBillMainMenu
              pendingReceivedCount={pendingReceivedCount}
              activeManageCount={activeCreatedCount + pendingReceivedCount}
              onOpenHistory={() => {
                const hasCreatedHistory = bills.some(
                  (b) =>
                    isCreatorOfBill(b, currentUser.id) &&
                    (b.status === "SETTLED" || b.status === "CANCELLED" || allExternalMembersPaid(b))
                );
                const hasReceivedHistory = bills.some((b) => {
                  if (isCreatorOfBill(b, currentUser.id)) return false;
                  const own = getCurrentMember(b, currentUser.id);
                  return !!own && (own.paid || own.refunded || b.status === "CANCELLED");
                });
                setHistoryTab(!hasCreatedHistory && hasReceivedHistory ? "received" : "created");
                setView("history");
              }}
              onOpenManage={() => {
                setManageTab(
                  activeCreatedCount === 0 && pendingReceivedCount > 0
                    ? "received"
                    : "created"
                );
                setView("manage");
              }}
              onStartCreate={startCreate}
            />
          ) : view === "manage" ? (
            <SplitBillManageAndHistory
              mode="manage"
              activeTab={manageTab}
              bills={bills}
              currentUserId={currentUser.id}
              onChangeTab={setManageTab}
              onOpenDetail={(id) => handleOpenDetail(id, "manage", manageTab)}
              onAskCancel={(id) => {
                setSelectedBillId(id);
                setView("confirm-cancel");
              }}
              onStartPayment={handleStartPayment}
              onStartCreate={startCreate}
            />
          ) : view === "history" ? (
            <SplitBillManageAndHistory
              mode="history"
              activeTab={historyTab}
              bills={bills}
              currentUserId={currentUser.id}
              onChangeTab={setHistoryTab}
              onOpenDetail={(id) => handleOpenDetail(id, "history", historyTab)}
              onAskCancel={(id) => {
                setSelectedBillId(id);
                setView("confirm-cancel");
              }}
              onStartPayment={handleStartPayment}
              onStartCreate={startCreate}
            />
          ) : view === "create-form" ? (
            <SplitBillCreateForm
              draft={draft}
              onChange={setDraft}
              showToast={showToast}
            />
          ) : view === "create-members" ? (
            <SplitBillAddMembers
              billName={draft.name}
              totalAmount={draftTotalNum}
              currentUser={currentUser}
              members={selectedMembers}
              allocations={allocations}
              onAddMember={(user) => {
                setSelectedMembers((prev) =>
                  prev.some((m) => m.id === user.id)
                    ? prev
                    : [
                        ...prev,
                        {
                          ...user,
                          isCreator: false,
                          addMethod: "MANUAL_SEARCH",
                        },
                      ]
                );
                setAllocations((prev) => ({ ...prev, [user.id]: "" }));
              }}
              onRemoveMember={(uid) => {
                if (uid === currentUser.id) return;
                setSelectedMembers((prev) => prev.filter((m) => m.id !== uid));
                setAllocations((prev) => {
                  const next = { ...prev };
                  delete next[uid];
                  return next;
                });
              }}
              onChangeShare={(uid, val) => {
                setAllocations((prev) => ({ ...prev, [uid]: val }));
              }}
              onEqualSplit={(shares) => setAllocations(shares)}
            />
          ) : (view === "detail" || view === "created-summary") && selectedBill ? (
            <SplitBillDetailView
              bill={selectedBill}
              currentUserId={currentUser.id}
            />
          ) : view === "confirm-cancel" && selectedBill ? (
            <SplitBillConfirmCancel bill={selectedBill} />
          ) : view === "payment-source" && paymentBill ? (
            <SplitBillSourceStep
              bill={paymentBill}
              dueAmount={dueForPayment}
              sources={sources}
              selectedSourceId={selectedSourceId}
              onSelectSource={setSelectedSourceId}
            />
          ) : view === "pin" && paymentBill ? (
            <SplitBillPinStep
              dueAmount={dueForPayment}
              pin={pin}
              simulateFail={simulateFail}
              isDemoUser={currentUser.isDemo}
              isSubmitting={isSubmitting}
              onChangePin={setPin}
              onToggleSimulateFail={setSimulateFail}
              onSubmitPin={handleConfirmPayment}
            />
          ) : view === "receipt" && lastReceipt ? (
            <SplitBillReceiptStep receipt={lastReceipt} showToast={showToast} />
          ) : null}
        </main>

        {/* Floating + FAB on Kelola Split Bill */}
        {view === "manage" && (
          <button
            type="button"
            onClick={startCreate}
            aria-label="Buat Split Bill"
            className="absolute bottom-5 right-5 w-13 h-13 rounded-2xl bg-[#009339] hover:bg-[#007c30] text-white shadow-lg grid place-items-center transition-transform hover:scale-105 cursor-pointer"
          >
            <Plus className="w-6 h-6" />
          </button>
        )}

        {/* Sticky Footer */}
        {view === "create-form" && (
          <footer className="px-4 sm:px-6 py-3.5 border-t border-[#eaf1ec] bg-white grid grid-cols-2 gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setDraft(BLANK_DRAFT);
                setView("home");
              }}
              className="py-3 px-4 rounded-xl border border-[#d6e4da] bg-white hover:bg-[#f6faf6] text-xs font-extrabold text-[#022f3a] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleNextMembers}
              className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] text-xs font-extrabold text-[#022f3a] cursor-pointer"
            >
              <span>Lanjut</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </footer>
        )}

        {view === "create-members" && (
          <footer className="px-4 sm:px-6 py-3.5 border-t border-[#eaf1ec] bg-white shrink-0">
            <button
              type="button"
              disabled={!isDraftAllocationValid || isSubmitting}
              onClick={handleCreateBill}
              className="w-full inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] disabled:bg-[#dce7de] disabled:text-[#7e918b] disabled:cursor-not-allowed text-xs font-extrabold text-[#022f3a] cursor-pointer"
            >
              {isSubmitting ? (
                <UletLoader
                  variant="inline"
                  size="sm"
                  tone="on-primary"
                  label="Membuat Split Bill..."
                />
              ) : (
                <>
                  <span>Buat Split Bill</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </footer>
        )}

        {view === "created-summary" && (
          <footer className="px-4 sm:px-6 py-3.5 border-t border-[#eaf1ec] bg-white shrink-0">
            <button
              type="button"
              onClick={() => {
                setManageTab("created");
                setView("manage");
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] text-xs font-extrabold text-[#022f3a] cursor-pointer"
            >
              <span>Selesai</span>
              <Check className="w-4 h-4" />
            </button>
          </footer>
        )}

        {view === "detail" && selectedBill && (
          <footer className="px-4 sm:px-6 py-3.5 border-t border-[#eaf1ec] bg-white shrink-0">
            {detailReturn.view !== "history" &&
            isCreatorOfBill(selectedBill, currentUser.id) &&
            selectedBill.status === "ACTIVE" ? (
              <button
                type="button"
                onClick={() => setView("confirm-cancel")}
                className="w-full py-3 px-4 rounded-xl bg-[#e34b46] hover:bg-[#cc3e39] text-xs font-extrabold text-white cursor-pointer"
              >
                Batalkan Split Bill
              </button>
            ) : detailReturn.view !== "history" &&
              isPayableByUser(selectedBill, currentUser.id) ? (
              <button
                type="button"
                onClick={() => handleStartPayment(selectedBill.id)}
                className="w-full inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] text-xs font-extrabold text-[#022f3a] cursor-pointer"
              >
                <span>Bayar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={goBack}
                className="w-full inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] text-xs font-extrabold text-[#022f3a] cursor-pointer"
              >
                <span>Selesai</span>
                <Check className="w-4 h-4" />
              </button>
            )}
          </footer>
        )}

        {view === "confirm-cancel" && (
          <footer className="px-4 sm:px-6 py-3.5 border-t border-[#eaf1ec] bg-white grid grid-cols-2 gap-3 shrink-0">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setManageTab("created");
                setView("manage");
              }}
              className="py-3 px-4 rounded-xl border border-[#d6e4da] bg-white hover:bg-[#f6faf6] text-xs font-extrabold text-[#022f3a] cursor-pointer"
            >
              Kembali
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleConfirmCancel}
              className="py-3 px-4 rounded-xl bg-[#e34b46] hover:bg-[#cc3e39] text-xs font-extrabold text-white cursor-pointer flex items-center justify-center"
            >
              {isSubmitting ? (
                <UletLoader
                  variant="inline"
                  size="sm"
                  tone="on-dark"
                  label="Membatalkan..."
                />
              ) : (
                "Batalkan Split Bill"
              )}
            </button>
          </footer>
        )}

        {view === "payment-source" && (
          <footer className="px-4 sm:px-6 py-3.5 border-t border-[#eaf1ec] bg-white grid grid-cols-2 gap-3 shrink-0">
            <button
              type="button"
              onClick={goBack}
              className="py-3 px-4 rounded-xl border border-[#d6e4da] bg-white hover:bg-[#f6faf6] text-xs font-extrabold text-[#022f3a] cursor-pointer"
            >
              Kembali
            </button>
            <button
              type="button"
              disabled={!canContinuePayment}
              onClick={() => {
                setPin("");
                setSimulateFail(false);
                setView("pin");
              }}
              className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] disabled:bg-[#dce7de] disabled:text-[#7e918b] disabled:cursor-not-allowed text-xs font-extrabold text-[#022f3a] cursor-pointer"
            >
              <span>Lanjutkan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </footer>
        )}

        {view === "pin" && (
          <footer className="px-4 sm:px-6 py-3.5 border-t border-[#eaf1ec] bg-white grid grid-cols-2 gap-3 shrink-0">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={goBack}
              className="py-3 px-4 rounded-xl border border-[#d6e4da] bg-white hover:bg-[#f6faf6] text-xs font-extrabold text-[#022f3a] cursor-pointer"
            >
              Kembali
            </button>
            <button
              type="button"
              disabled={pin.length !== 6 || isSubmitting}
              onClick={handleConfirmPayment}
              className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] disabled:bg-[#dce7de] disabled:text-[#7e918b] disabled:cursor-not-allowed text-xs font-extrabold text-[#022f3a] cursor-pointer"
            >
              {isSubmitting ? (
                <UletLoader
                  variant="inline"
                  size="sm"
                  tone="on-primary"
                  label="Memproses..."
                />
              ) : (
                <>
                  <span>Konfirmasi</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </footer>
        )}

        {view === "receipt" && (
          <footer className="px-4 sm:px-6 py-3.5 border-t border-[#eaf1ec] bg-white shrink-0">
            {lastReceipt?.success !== false ? (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setView("home")}
                  className="flex-1 py-3 px-4 rounded-xl border border-[#d6e4da] bg-white hover:bg-[#f6faf6] text-xs font-extrabold text-[#022f3a] cursor-pointer"
                >
                  Kembali ke Menu
                </button>
                <button
                  type="button"
                  onClick={triggerSplitBillReceiptDownload}
                  aria-label="Download bukti pembayaran"
                  title="Download bukti pembayaran"
                  className="w-11 h-11 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] text-[#022f3a] grid place-items-center shrink-0 cursor-pointer"
                >
                  <Download className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setView("home")}
                className="w-full py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] text-xs font-extrabold text-[#022f3a] cursor-pointer"
              >
                Kembali ke Menu
              </button>
            )}
          </footer>
        )}

        {/* Toast */}
        {toastMsg && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl bg-[#022f3a] text-white text-xs font-semibold shadow-lg"
          >
            {toastMsg}
          </div>
        )}
      </section>
    </div>
  );
};
