import { NavBar } from "@/components/layout/nav-bar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Event, Ticket } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/hooks/use-auth";

export default function EventPage({ params }: { params: { id: string } }) {
  const { toast } = useToast();
  const { user } = useAuth();
  
  const { data: event, isLoading: eventLoading } = useQuery<Event>({
    queryKey: [`/api/events/${params.id}`],
  });

  const { data: ticket } = useQuery<Ticket>({
    queryKey: [`/api/events/${params.id}/ticket`],
    enabled: !!user,
  });

  const registerMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/events/${params.id}/register`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/events/${params.id}/ticket`] });
      toast({ title: "Successfully registered for event" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to register",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (eventLoading) {
    return (
      <div>
        <NavBar />
        <div className="container mx-auto px-4 py-8">
          <Card className="w-full h-96 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div>
        <NavBar />
        <div className="container mx-auto px-4 py-8">
          <Card className="p-8 text-center">
            <h2 className="text-2xl font-bold">Event not found</h2>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div>
      <NavBar />
      
      <main className="container mx-auto px-4 py-8">
        <Card className="max-w-4xl mx-auto p-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-4">{event.title}</h1>
            
            <div className="flex flex-wrap gap-4 text-muted-foreground mb-6">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5" />
                <span>{format(new Date(event.startDate), "PPP")}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                <span>{event.isVirtual ? "Virtual Event" : event.location}</span>
              </div>
              {event.maxAttendees && event.maxAttendees > 0 && (
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  <span>{event.maxAttendees} max attendees</span>
                </div>
              )}
            </div>

            <p className="whitespace-pre-wrap">{event.description}</p>
          </div>

          {user && !ticket && (
            <Button
              onClick={() => registerMutation.mutate()}
              disabled={registerMutation.isPending}
              className="w-full md:w-auto"
            >
              {registerMutation.isPending ? "Registering..." : "Register for Event"}
            </Button>
          )}

          {ticket && (
            <div className="bg-primary/10 p-4 rounded-lg">
              <p className="font-semibold text-primary">
                You're registered for this event!
              </p>
            </div>
          )}

          {!user && (
            <div className="bg-muted p-4 rounded-lg">
              <p>Please login to register for this event.</p>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}
