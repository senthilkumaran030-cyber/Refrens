import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, Printer, XCircle } from 'lucide-react';
import type { Quotation } from '../../types/refrens';
import { QuotationPreview } from './QuotationPreview';
import { generateQuotationPdf } from '../../utils/pdfGenerator';
import { RefrensLogo } from '../common/RefrensLogo';

interface PublicQuotePortalProps {
  shareToken: string;
  onExit: () => void;
}

export const PublicQuotePortal: React.FC<PublicQuotePortalProps> = ({ shareToken, onExit }) => {
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    setLoading(true);
    fetch(`/api/public/quote/${encodeURIComponent(shareToken)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Quotation unavailable');
        setQuotation(data.quotation);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load quotation'))
      .finally(() => setLoading(false));
  }, [shareToken]);

  const handleRespond = async (decision: 'accepted' | 'rejected') => {
    setSubmitting(true);
    setActionMsg('');
    try {
      const res = await fetch(`/api/public/quote/${encodeURIComponent(shareToken)}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, feedback }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit response');
      setQuotation(data.quotation);
      setActionMsg(
        decision === 'accepted'
          ? 'Thank you! Quotation marked as Accepted.'
          : 'Your rejection and feedback have been recorded.'
      );
    } catch (err: unknown) {
      setActionMsg(err instanceof Error ? err.message : 'Failed to submit response');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-white px-5 py-3.5">
          <RefrensLogo variant="light" />
          <div className="flex flex-wrap items-center gap-2.5">
            {quotation && (
              <>
                <button
                  type="button"
                  onClick={() => generateQuotationPdf(quotation)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F8FAFC]"
                >
                  <Download className="h-4 w-4" /> Download PDF
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F8FAFC]"
                >
                  <Printer className="h-4 w-4" /> Print
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onExit}
              className="rounded-lg bg-[#7138D8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#5E2AB8]"
            >
              Visit Refrens
            </button>
          </div>
        </div>

        {loading && (
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-12 text-center text-sm text-[#64748B]">
            Loading quotation document...
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center space-y-4">
            <p className="text-sm font-medium text-red-700">{error}</p>
            <button
              type="button"
              onClick={onExit}
              className="rounded-lg bg-[#7138D8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5E2AB8]"
            >
              Back to Refrens Home
            </button>
          </div>
        )}

        {quotation && (
          <>
            <QuotationPreview quotation={quotation} />

            {/* Customer Online Acceptance Box */}
            <div className="no-print rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#111827]">
                    Customer Response & Approval
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Current Status: <span className="font-semibold uppercase text-[#7138D8]">{quotation.status}</span>
                  </p>
                </div>
              </div>

              {quotation.customerFeedback && (
                <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-3 text-xs text-[#111827]">
                  <span className="font-semibold">Recorded Feedback:</span> {quotation.customerFeedback}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#111827]">
                  Comments or Requested Changes (optional)
                </label>
                <textarea
                  rows={2}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Add PO number, delivery notes, or revision requests..."
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:border-[#7138D8] focus:outline-none"
                />
              </div>

              {actionMsg && (
                <p className="text-sm font-medium text-[#7138D8]">{actionMsg}</p>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleRespond('accepted')}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  <CheckCircle2 className="h-4 w-4" /> Accept Quotation
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleRespond('rejected')}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                >
                  <XCircle className="h-4 w-4" /> Decline / Request Revision
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
