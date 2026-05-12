import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchInternReviews, InternReview } from "@/lib/intern-reviews";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Quote, User, School, Briefcase, Star, Heart } from "lucide-react";

export const Route = createFileRoute("/intern-reviews")({
  component: InternReviewsPage,
});

function InternReviewsPage() {
  const { data: reviews, isLoading, error } = useQuery({
    queryKey: ["intern-reviews"],
    queryFn: fetchInternReviews,
  });

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center gap-4">
        <p className="text-red-500">เกิดข้อผิดพลาดในการดึงข้อมูล</p>
        <button 
          onClick={() => window.location.reload()}
          className="rounded-lg bg-primary px-4 py-2 text-white hover:bg-primary/90"
        >
          ลองใหม่อีกครั้ง
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Header Section */}
      <section className="relative overflow-hidden bg-white py-16 md:py-24">
        <div className="absolute inset-0 -z-10 opacity-5">
          <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-primary blur-3xl" />
          <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-blue-400 blur-3xl" />
        </div>
        
        <div className="container mx-auto px-4 text-center">
          <Badge variant="outline" className="mb-4 border-primary/20 bg-primary/5 px-4 py-1 text-primary">
            Intern Reviews
          </Badge>
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-zinc-900 md:text-5xl lg:text-6xl">
            ประสบการณ์จาก <span className="text-primary">Intern รุ่นพี่</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-zinc-600">
            ฟังเสียงสะท้อนจากเหล่านักศึกษาฝึกงานที่ได้มาร่วมสร้างสรรค์นวัตกรรมกับ BOTNOI Academy
          </p>
        </div>
      </section>

      {/* Reviews Grid */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews?.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
        
        {reviews?.length === 0 && (
          <div className="flex h-64 flex-col items-center justify-center text-zinc-500">
            <Quote className="mb-4 h-12 w-12 opacity-20" />
            <p>ยังไม่มีข้อมูลรีวิวในขณะนี้</p>
          </div>
        )}
      </section>
    </div>
  );
}

function ReviewCard({ review }: { review: InternReview }) {
  const getInitial = (name: string) => name ? name.charAt(0).toUpperCase() : "?";

  return (
    <Card className="group h-full overflow-hidden border-none bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <CardContent className="p-0">
        <div className="flex h-full flex-col">
          {/* Top part with Image or Initial */}
          <div className="relative flex items-center gap-4 p-6 pb-4">
            <Avatar className="h-16 w-16 border-2 border-white shadow-md">
              {review.image ? (
                <AvatarImage src={review.image} alt={review.firstlast_name} className="object-cover" />
              ) : (
                <AvatarFallback className="bg-primary/10 text-xl font-bold text-primary">
                  {getInitial(review.firstlast_name)}
                </AvatarFallback>
              )}
            </Avatar>
            
            <div className="flex-1 overflow-hidden">
              <h3 className="truncate text-lg font-bold text-zinc-900">
                {review.firstlast_name}
                {review.nickname && <span className="ml-2 font-medium text-zinc-500">({review.nickname})</span>}
              </h3>
              <div className="mt-1 flex flex-col gap-1">
                {review.position && (
                  <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                    <Briefcase className="h-3 w-3" />
                    <span className="truncate">{review.position}</span>
                  </div>
                )}
                {review.university && (
                  <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                    <School className="h-3 w-3" />
                    <span className="truncate">{review.university}</span>
                  </div>
                )}
              </div>
            </div>
            
            <Quote className="absolute top-6 right-6 h-8 w-8 rotate-180 opacity-5 transition-opacity group-hover:opacity-10" />
          </div>

          {/* Review Content */}
          <div className="flex-1 px-6 py-4">
            <div className="relative">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-700">
                {review.review}
              </p>
            </div>

            {/* Tags / Skills */}
            <div className="mt-6 flex flex-wrap gap-2">
              {review.feeling && (
                <Badge variant="secondary" className="bg-orange-50 text-orange-600 hover:bg-orange-100">
                  <Heart className="mr-1 h-3 w-3 fill-orange-600" />
                  {review.feeling}
                </Badge>
              )}
              {review.skill && review.skill.split(',').map((s, idx) => (
                <Badge key={idx} variant="secondary" className="bg-blue-50 text-blue-600 hover:bg-blue-100">
                  <Star className="mr-1 h-3 w-3 fill-blue-600" />
                  {s.trim()}
                </Badge>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-auto border-t border-zinc-50 bg-zinc-50/50 px-6 py-3">
            <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">
              {new Date(review.created_at).toLocaleDateString('th-TH', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
