import React, { useState } from "react";
import { Star, MessageSquare, ThumbsUp, ThumbsDown, Send, CheckCircle2 } from "lucide-react";
import { User } from "../types";

interface FeedbackPageProps {
  token: string | null;
  user: User | null;
  addToast: (msg: string) => void;
}

export default function FeedbackPage({ token, user, addToast }: FeedbackPageProps) {
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [recommend, setRecommend] = useState<boolean | null>(null);
  const [comments, setComments] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      addToast("Please select a rating before submitting.");
      return;
    }
    if (comments.trim().length < 5) {
      addToast("Feedback must contain constructive text (min 5 characters).");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          email: user?.email || "anonymous@crownridge.com",
          feedbackText: comments,
          rating: rating,
          recommendScore: recommend === true ? 10 : recommend === false ? 5 : 8,
          category: "Estimation Engine"
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to submit feedback.");
      }

      setIsSubmitted(true);
      addToast("Thank you for your regulatory feedback!");
    } catch (err: any) {
      console.error(err);
      addToast(`Submission error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setRating(0);
    setRecommend(null);
    setComments("");
    setIsSubmitted(false);
  };

  return (
    <div className="p-4 sm:p-8 max-w-2xl mx-auto font-sans text-[#0F172A] min-h-screen">
      
      {/* Page Header */}
      <div className="mb-8 border-b border-[#E2E8F0] pb-5">
        <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] flex items-center gap-2.5">
          <MessageSquare className="w-7 h-7 text-[#4F46E5]" />
          Feedback Hub
        </h2>
        <p className="text-xs text-[#64748B] mt-1 font-semibold">
          Tell us about your experience using the Crownridge AI timeline estimation engine.
        </p>
      </div>

      {isSubmitted ? (
        <div className="p-8 rounded-2xl border border-green-200 bg-green-50 text-center flex flex-col items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-green-100 border border-green-200 flex items-center justify-center text-[#16A34A]">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-[#0F172A] font-bold text-base">Feedback Submitted Successfully</h3>
            <p className="text-xs text-[#64748B] font-semibold mt-1.5 leading-relaxed max-w-md mx-auto">
              Your details are safely cataloged and will assist our analysts in fine-tuning regional planning baseline indicators.
            </p>
          </div>
          <button 
            type="button"
            onClick={handleReset}
            className="mt-4 px-5 py-2.5 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] font-bold text-xs cursor-pointer shadow-xs transition-colors"
          >
            Submit Another Feedback
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Section 1: Rate Output */}
          <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] flex flex-col gap-4 shadow-xs">
            <div>
              <label className="text-xs font-bold text-[#0F172A] uppercase tracking-wider block font-mono">
                Rate timeline accuracy
              </label>
              <p className="text-xs text-[#64748B] font-semibold mt-1 leading-normal">
                How accurately did the estimated timeline reflect your expected local regulatory baseline?
              </p>
            </div>
            
            {/* Stars rendering */}
            <div className="flex items-center gap-2 mt-1">
              {[1, 2, 3, 4, 5].map((starValue) => {
                const isActive = (hoverRating || rating) >= starValue;
                return (
                  <button
                    key={starValue}
                    type="button"
                    onClick={() => setRating(starValue)}
                    onMouseEnter={() => setHoverRating(starValue)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 cursor-pointer transform hover:scale-110 active:scale-95 duration-100 transition-all focus:outline-none"
                    aria-label={`Rate ${starValue} star`}
                  >
                    <Star 
                      className={`w-7 h-7 ${
                        isActive 
                          ? "fill-[#4F46E5] text-[#4F46E5]" 
                          : "text-[#CBD5E1] hover:text-[#94A3B8]"
                      }`} 
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Recommend Tool */}
          <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] flex flex-col gap-3.5 shadow-xs">
            <div>
              <label className="text-xs font-bold text-[#0F172A] uppercase tracking-wider block font-mono">
                Recommendation Score
              </label>
              <p className="text-xs text-[#64748B] font-semibold mt-1">
                Would you recommend our Estimator platform to project managers and planning engineers?
              </p>
            </div>

            <div className="flex items-center gap-3.5 mt-1">
              <button
                type="button"
                onClick={() => setRecommend(true)}
                className={`flex-1 py-2.5 px-4 border rounded-xl flex items-center justify-center gap-2 font-bold text-xs duration-150 transition-all cursor-pointer ${
                  recommend === true 
                    ? "bg-[#4F46E5] border-[#4F46E5] text-white shadow-xs" 
                    : "bg-[#FAFAFC] border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                Yes, Definitely
              </button>
              <button
                type="button"
                onClick={() => setRecommend(false)}
                className={`flex-1 py-2.5 px-4 border rounded-xl flex items-center justify-center gap-2 font-bold text-xs duration-150 transition-all cursor-pointer ${
                  recommend === false 
                    ? "bg-rose-50 border-rose-205 text-[#DC2626]"
                    : "bg-[#FAFAFC] border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                }`}
              >
                <ThumbsDown className="w-3.5 h-3.5" />
                Needs Improvement
              </button>
            </div>
          </div>

          {/* Section 3: Additional Comments */}
          <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] flex flex-col gap-2.5 shadow-xs">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-[#0F172A] uppercase tracking-wider font-mono">
                Additional Remarks
              </label>
              <span className="text-[9px] text-[#94A3B8] font-mono font-bold">{comments.length}/500</span>
            </div>
            <p className="text-xs text-[#64748B] font-semibold -mt-1 leading-normal">
              Any specific feature requests or feedback on regulatory authority parameters?
            </p>

            <textarea
              rows={4}
              maxLength={500}
              placeholder="Provide comments about your regulatory evaluation expectations..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="bg-white border border-[#E2E8F0] rounded-xl px-4 py-3 placeholder-[#94A3B8] text-xs focus:outline-none focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5] resize-none text-[#0F172A] font-semibold shadow-xs"
            />
          </div>

          {/* Submit Button block */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-6 py-3 bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors ${
                isSubmitting ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              {isSubmitting ? "Submitting..." : "Submit Feedback"}
            </button>
          </div>

        </form>
      )}

    </div>
  );
}
