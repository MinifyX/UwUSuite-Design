import { clsx } from "clsx";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "../icons/Icon.js";
import { ICONS } from "../icons/vocabulary.js";
import { copyText } from "../mobile/List.js";
import { Button, IconButton } from "./Button.js";
import { Card, Hint } from "./Card.js";
import { Dialog } from "./Dialog.js";
import { Pill, Tag } from "./Pill.js";

/** `kind` of a receipt (UwUMail-Server docs/jmap-receipts.md). */
export type ReceiptKind = "payment" | "invoice" | "refund";

/** The fields of the server's Receipt object the components show. */
export interface ReceiptData {
  kind: ReceiptKind;
  /** Minor units (cents), negative for a refund. */
  amount: number;
  /** ISO 4217, e.g. "EUR". */
  currency: string;
  payee: string;
  /** "PayPal", "Visa …1234". */
  method?: string | null;
  transactionId?: string | null;
  /** `YYYY-MM-DD`. */
  date: string;
  business?: boolean;
  /** True when one of the documents is an invoice PDF. */
  invoice?: boolean;
}

/**
 * Every word the receipt components say. German defaults; apps pass `labels` with their own words.
 * `{amount}`, `{payee}`, `{method}`, `{id}`, `{date}`, `{days}` are filled in.
 */
export interface ReceiptLabels {
  paidTo: string;
  refundFrom: string;
  invoiceTo: string;
  via: string;
  refund: string;
  invoice: string;
  business: string;
  transaction: string;
  copyTransaction: string;
  toShipment: string;
  invoicePdf: string;
  rowPaid: string;
  rowRefund: string;
  rowInvoice: string;
  total: string;
  purgeOn: string;
  deleteTitle: string;
  deleteWarning: string;
  deleteAnyway: string;
  deleteConfirmLead: string;
  deleteSecured: string;
  deleteFinal: string;
  cancel: string;
}

export const RECEIPT_LABELS_DE: ReceiptLabels = {
  paidTo: "{amount} an {payee}",
  refundFrom: "{amount} zurück von {payee}",
  invoiceTo: "{amount} an {payee}",
  via: "bezahlt per {method}",
  refund: "Erstattung",
  invoice: "Rechnung",
  business: "Geschäftlich",
  transaction: "Transaktions-ID {id}",
  copyTransaction: "Transaktions-ID kopieren",
  toShipment: "Zum Paket",
  invoicePdf: "Rechnung (PDF)",
  rowPaid: "Bezahlt {amount}",
  rowRefund: "Erstattet {amount}",
  rowInvoice: "Rechnung {amount}",
  total: "Summe {amount}",
  purgeOn: "Wird endgültig gelöscht am {date}",
  deleteTitle: "Geschäftlichen Beleg löschen?",
  deleteWarning: "Geschäftlicher Beleg – nach GoBD bis zu 10 Jahre aufbewahren.",
  deleteAnyway: "Trotzdem löschen",
  deleteConfirmLead: "Der Beleg bleibt {days} Tage im Papierkorb und wird danach endgültig gelöscht.",
  deleteSecured: "Ich habe den Beleg anderweitig gesichert",
  deleteFinal: "Endgültig in den Papierkorb ({days} Tage)",
  cancel: "Abbrechen",
};

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (all, key: string) => (key in values ? String(values[key]) : all));

const useReceiptLabels = (labels?: Partial<ReceiptLabels>): ReceiptLabels => ({ ...RECEIPT_LABELS_DE, ...labels });

/**
 * Minor units as money: `formatAmount(2600, "EUR", "de-DE")` is "26,00 €". The currency's own
 * number of decimals decides the divisor (JPY has none). Without `signed` the sign is dropped,
 * because the components say "Erstattung" in words.
 */
export function formatAmount(minor: number, currency: string, locale?: string, signed = false): string {
  const format = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    signDisplay: signed ? "exceptZero" : "never",
  });
  const digits = format.resolvedOptions().maximumFractionDigits ?? 2;
  return format.format(minor / 10 ** digits);
}

/** `YYYY-MM-DD` (read as a calendar day, not shifted by the time zone) or a full ISO time. */
export function formatDay(
  value: string,
  locale?: string,
  options: Intl.DateTimeFormatOptions = { dateStyle: "medium" },
) {
  const dayOnly = /^\d{4}-\d{2}(-\d{2})?$/.test(value);
  const date = new Date(dayOnly ? `${value.length === 7 ? `${value}-01` : value}T00:00:00Z` : value);
  return new Intl.DateTimeFormat(locale, { ...options, ...(dayOnly && { timeZone: "UTC" }) }).format(date);
}

export interface ReceiptCardProps {
  receipt: ReceiptData;
  /** BCP 47, e.g. "de-DE"; default the browser's. */
  locale?: string;
  labels?: Partial<ReceiptLabels>;
  /** Shows the "Geschäftlich" toggle (aria-pressed). */
  onBusinessChange?: (business: boolean) => void;
  /** Copies the transaction id; default the browser clipboard. Apps show their toast here. */
  onCopy?: (text: string) => void;
  /** "Zum Paket": a link with `shipmentHref`, else a button with `onShowShipment`. */
  shipmentHref?: string;
  onShowShipment?: () => void;
  /** "Rechnung (PDF)": a link (download) with `invoiceHref`, else a button with `onOpenInvoice`. */
  invoiceHref?: string;
  onOpenInvoice?: () => void;
  /** The card's heading level: 3 (default) inside a mail. */
  level?: 2 | 3 | 4;
  className?: string;
}

const LINK_CLASS =
  "inline-flex h-8 items-center gap-1.5 rounded-control border border-line bg-surface px-3 text-meta font-medium text-ink hover:bg-elevated";

/** The receipt above a mail: what was paid to whom and how, its date and number, business or not. */
export function ReceiptCard({
  receipt,
  locale,
  labels: own,
  onBusinessChange,
  onCopy,
  shipmentHref,
  onShowShipment,
  invoiceHref,
  onOpenInvoice,
  level = 3,
  className,
}: ReceiptCardProps) {
  const labels = useReceiptLabels(own);
  const refund = receipt.kind === "refund" || receipt.amount < 0;
  // A refund shows its plus sign, so it reads as money coming back even without the tag.
  const amount = formatAmount(refund ? Math.abs(receipt.amount) : receipt.amount, receipt.currency, locale, refund);
  const main = fill(refund ? labels.refundFrom : receipt.kind === "invoice" ? labels.invoiceTo : labels.paidTo, {
    amount,
    payee: receipt.payee,
  });
  const title = (
    <>
      <span className="tabular-nums">{main}</span>
      {receipt.method && !refund && (
        <span className="font-normal text-muted"> · {fill(labels.via, { method: receipt.method })}</span>
      )}
    </>
  );
  const id = receipt.transactionId;
  return (
    <Card
      level={level}
      icon={ICONS.receipt}
      title={title}
      subtitle={
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {refund && <Tag tone="success">{labels.refund}</Tag>}
          <span>{formatDay(receipt.date, locale)}</span>
          {id && (
            <span className="inline-flex min-w-0 items-center gap-1">
              <span className="[overflow-wrap:anywhere]">· {fill(labels.transaction, { id })}</span>
              <IconButton
                icon={ICONS.copy}
                size="sm"
                label={labels.copyTransaction}
                onClick={() => (onCopy ? onCopy(id) : void copyText(id))}
              />
            </span>
          )}
        </span>
      }
      className={className}
    >
      {/* The toggle sits with the actions, not in the header, so a phone keeps the title's width. */}
      {(onBusinessChange || shipmentHref || onShowShipment || invoiceHref || onOpenInvoice) && (
        <div className="flex flex-wrap gap-2">
          {onBusinessChange && (
            <Pill active={!!receipt.business} onClick={() => onBusinessChange(!receipt.business)}>
              <Icon icon={ICONS.work} size="xs" />
              {labels.business}
            </Pill>
          )}
          {shipmentHref ? (
            <a href={shipmentHref} className={LINK_CLASS}>
              <Icon icon={ICONS.parcel} size="sm" />
              {labels.toShipment}
            </a>
          ) : (
            onShowShipment && (
              <Button size="sm" icon={ICONS.parcel} onClick={onShowShipment}>
                {labels.toShipment}
              </Button>
            )
          )}
          {invoiceHref ? (
            <a href={invoiceHref} download className={LINK_CLASS}>
              <Icon icon={ICONS.file} size="sm" />
              {labels.invoicePdf}
            </a>
          ) : (
            onOpenInvoice && (
              <Button size="sm" icon={ICONS.file} onClick={onOpenInvoice}>
                {labels.invoicePdf}
              </Button>
            )
          )}
        </div>
      )}
    </Card>
  );
}

export interface ReceiptRowProps {
  receipt: ReceiptData;
  locale?: string;
  labels?: Partial<ReceiptLabels>;
  /** Shows the payee in front (the Belege list); the parcel view leaves it out. */
  showPayee?: boolean;
  /** Something on the right: a menu, the trash badge. */
  aside?: ReactNode;
  className?: string;
}

/** One receipt in a line: "Bezahlt 26,00 € · PayPal", the invoice and business marks. Not interactive itself. */
export function ReceiptRow({ receipt, locale, labels: own, showPayee = false, aside, className }: ReceiptRowProps) {
  const labels = useReceiptLabels(own);
  const refund = receipt.kind === "refund" || receipt.amount < 0;
  const amount = formatAmount(refund ? Math.abs(receipt.amount) : receipt.amount, receipt.currency, locale, refund);
  const text = fill(refund ? labels.rowRefund : receipt.kind === "invoice" ? labels.rowInvoice : labels.rowPaid, {
    amount,
  });
  return (
    <div className={clsx("flex min-h-9 flex-wrap items-center gap-x-2 gap-y-1 text-meta", className)}>
      <Icon icon={ICONS.receipt} size="sm" className="text-muted" />
      {showPayee && <span className="min-w-0 truncate font-semibold">{receipt.payee}</span>}
      <span className="tabular-nums">
        {text}
        {receipt.method && <span className="text-muted"> · {receipt.method}</span>}
      </span>
      {refund && <Tag tone="success">{labels.refund}</Tag>}
      {receipt.invoice && (
        <Tag>
          <Icon icon={ICONS.file} size="xs" className="mr-1" />
          {labels.invoice}
        </Tag>
      )}
      {receipt.business && (
        <Tag tone="pink">
          <Icon icon={ICONS.work} size="xs" className="mr-1" />
          {labels.business}
        </Tag>
      )}
      {aside && <span className="ml-auto">{aside}</span>}
    </div>
  );
}

export interface ReceiptMonthHeaderProps {
  /** `YYYY-MM`. */
  month: string;
  /** The month's sum in minor units (refunds already subtracted). */
  total: number;
  currency: string;
  locale?: string;
  labels?: Partial<ReceiptLabels>;
  /** Heading level: 3 by default. */
  level?: 2 | 3 | 4;
  className?: string;
}

/** The month above its receipts in the Belege list, with the month's sum on the right. */
export function ReceiptMonthHeader({
  month,
  total,
  currency,
  locale,
  labels: own,
  level = 3,
  className,
}: ReceiptMonthHeaderProps) {
  const labels = useReceiptLabels(own);
  const Heading = `h${level}` as const;
  return (
    <div className={clsx("flex items-baseline justify-between gap-4 border-b border-hairline pt-4 pb-1.5", className)}>
      <Heading className="text-meta font-bold">{formatDay(month, locale, { month: "long", year: "numeric" })}</Heading>
      <span className="text-meta text-muted tabular-nums">
        {fill(labels.total, { amount: formatAmount(total, currency, locale, total < 0) })}
      </span>
    </div>
  );
}

export interface ReceiptPurgeBadgeProps {
  /** `purgeAfter` from the server (`YYYY-MM-DD` or an ISO time). */
  purgeAfter: string;
  locale?: string;
  labels?: Partial<ReceiptLabels>;
  className?: string;
}

/** In the trash: "Wird endgültig gelöscht am 11.01.2027". */
export function ReceiptPurgeBadge({ purgeAfter, locale, labels: own, className }: ReceiptPurgeBadgeProps) {
  const labels = useReceiptLabels(own);
  return (
    <Tag tone="warning" className={className}>
      <Icon icon={ICONS.pending} size="xs" className="mr-1" />
      {fill(labels.purgeOn, { date: formatDay(purgeAfter, locale) })}
    </Tag>
  );
}

export interface ReceiptDeleteDialogProps {
  open: boolean;
  onClose: () => void;
  /** Called after both steps; the app destroys the receipt (the server keeps it `graceDays`). */
  onConfirm: () => void;
  /** Days in the trash, from the server's `graceDays`. */
  graceDays?: number;
  /** The receipt in one line (e.g. a ReceiptRow) so it is clear which one goes. */
  receipt?: ReactNode;
  busy?: boolean;
  labels?: Partial<ReceiptLabels>;
}

/**
 * Deleting a business receipt asks twice: first the GoBD warning with "Trotzdem löschen", then a
 * box to tick ("anderweitig gesichert") before the final button works. Starts on "Abbrechen".
 */
export function ReceiptDeleteDialog({
  open,
  onClose,
  onConfirm,
  graceDays = 30,
  receipt,
  busy,
  labels: own,
}: ReceiptDeleteDialogProps) {
  const labels = useReceiptLabels(own);
  const [step, setStep] = useState<1 | 2>(1);
  const [secured, setSecured] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  const id = useId();
  const describedBy = `${id}-text`;

  // Every opening starts at step 1 (state adjusted while rendering, not in an effect).
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    setStep(1);
    setSecured(false);
  }
  // Step 2 replaces the buttons; focus goes to the box, which is what has to happen next.
  useEffect(() => {
    if (step === 2) box.current?.focus();
  }, [step]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={labels.deleteTitle}
      describedBy={describedBy}
      width="sm"
      tone="warning"
      footer={
        <>
          <Button data-autofocus onClick={onClose}>
            {labels.cancel}
          </Button>
          {step === 1 ? (
            <Button variant="danger" icon={ICONS.delete} onClick={() => setStep(2)}>
              {labels.deleteAnyway}
            </Button>
          ) : (
            // Disabled until ticked, so a double click on "Trotzdem löschen" never lands here.
            <Button variant="danger" icon={ICONS.delete} disabled={!secured} busy={busy} onClick={onConfirm}>
              {fill(labels.deleteFinal, { days: graceDays })}
            </Button>
          )}
        </>
      }
    >
      <div className="flex flex-col gap-3 px-6 pt-1 pb-5">
        {receipt}
        <Hint tone="warning" id={step === 1 ? describedBy : undefined}>
          <Icon icon={ICONS.warning} size="sm" className="mr-1.5 inline align-[-3px]" />
          {labels.deleteWarning}
        </Hint>
        {step === 2 && (
          <>
            <p id={describedBy} className="text-meta">
              {fill(labels.deleteConfirmLead, { days: graceDays })}
            </p>
            <label className="flex min-h-6 items-start gap-2.5 text-body">
              <input
                ref={box}
                type="checkbox"
                className="mt-1 size-4 shrink-0"
                checked={secured}
                aria-describedby={describedBy}
                onChange={(event) => setSecured(event.target.checked)}
              />
              {labels.deleteSecured}
            </label>
          </>
        )}
      </div>
    </Dialog>
  );
}
