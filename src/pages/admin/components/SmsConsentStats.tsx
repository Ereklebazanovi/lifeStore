// src/pages/admin/components/SmsConsentStats.tsx
// SMS თანხმობა: სულ რამდენი ნომერია ბაზაში — პერიოდის ფილტრის გარეშე (მხოლოდ ადმინი).
import React, { useEffect, useMemo, useState } from "react";
import { MessageSquare } from "lucide-react";
import { listSmsConsents } from "../../../services/smsConsentService";
import type { SmsConsent } from "../../../services/smsConsentService";

const SmsConsentStats: React.FC = () => {
  const [consents, setConsents] = useState<SmsConsent[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    listSmsConsents()
      .then((list) => active && setConsents(list))
      .catch((error) => {
        console.error("SMS თანხმობების წაკითხვა ვერ მოხერხდა", error);
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    if (!consents) return null;
    const count = (status: SmsConsent["status"]) => consents.filter((c) => c.status === status).length;
    return { yes: count("yes"), no: count("no"), waiting: count("asked") };
  }, [consents]);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm" data-testid="sms-consent-stats">
      <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2 mb-3">
        <MessageSquare className="w-4 h-4 text-gray-400" />
        SMS თანხმობა
      </h3>
      {failed ? (
        <p className="text-sm text-gray-500">მონაცემები ვერ ჩაიტვირთა</p>
      ) : !stats ? (
        <p className="text-sm text-gray-400">იტვირთება…</p>
      ) : (
        <>
          <p className="text-3xl font-semibold text-gray-900" data-testid="sms-consent-yes">
            {stats.yes}
            <span className="ml-2 text-sm font-normal text-gray-600">ნომერი თანახმაა</span>
          </p>
          <p className="mt-2 text-sm text-gray-500">
            უარი: {stats.no} · პასუხი არ არის: {stats.waiting}
          </p>
        </>
      )}
    </div>
  );
};

export default SmsConsentStats;
