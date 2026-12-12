import { useState } from "react";
import {
  Button,
  ReceiptCard,
  ReceiptDeleteDialog,
  ReceiptMonthHeader,
  ReceiptPurgeBadge,
  ReceiptRow,
  type ReceiptData,
} from "../../src";
import { Panel, Rules, Sub } from "./ui";

const PAYMENT: ReceiptData = {
  kind: "payment",
  amount: 2600,
  currency: "EUR",
  payee: "Beispielhandel-Nord",
  method: "PayPal",
  transactionId: "7XK12345AB678901C",
  date: "2026-12-12",
  invoice: true,
};
const REFUND: ReceiptData = { ...PAYMENT, kind: "refund", amount: -1299, transactionId: null, date: "2026-12-03" };

/** UwUMail's Belege: the card on a mail, rows in the list and the parcel view, the two-step delete. */
export function Receipts() {
  const [business, setBusiness] = useState(false);
  const [open, setOpen] = useState(false);
  const receipt = { ...PAYMENT, business };
  return (
    <Sub title="Belege">
      <Panel className="flex flex-col gap-4">
        <ReceiptCard
          receipt={receipt}
          locale="de-DE"
          onBusinessChange={setBusiness}
          onShowShipment={() => {}}
          onOpenInvoice={() => {}}
        />
        <ReceiptCard receipt={REFUND} locale="de-DE" />
        <div>
          <ReceiptMonthHeader month="2026-12" total={PAYMENT.amount + REFUND.amount} currency="EUR" locale="de-DE" />
          <ReceiptRow receipt={receipt} locale="de-DE" showPayee />
          <ReceiptRow receipt={REFUND} locale="de-DE" showPayee />
          <ReceiptRow
            receipt={{ ...PAYMENT, business: true, invoice: false }}
            locale="de-DE"
            showPayee
            aside={<ReceiptPurgeBadge purgeAfter="2027-01-11" locale="de-DE" />}
          />
        </div>
        <Button variant="danger" className="self-start" onClick={() => setOpen(true)}>
          Geschäftlichen Beleg löschen
        </Button>
        <ReceiptDeleteDialog
          open={open}
          onClose={() => setOpen(false)}
          onConfirm={() => setOpen(false)}
          receipt={<ReceiptRow receipt={{ ...PAYMENT, business: true }} locale="de-DE" showPayee />}
        />
      </Panel>
      <Rules
        items={[
          [true, "Erstattung steht als Wort und mit Plus da, nicht nur in Grün."],
          [true, "Geschäftlich: Umschalter mit aria-pressed, in Zeilen Koffer-Symbol plus Text."],
          [true, "Löschen fragt zweimal; der letzte Knopf geht erst nach dem Häkchen."],
          [false, "Beträge selbst formatieren: immer formatAmount mit der Sprache der App."],
        ]}
      />
    </Sub>
  );
}
