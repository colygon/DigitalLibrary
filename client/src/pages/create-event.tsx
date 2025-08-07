import { NavBar } from "@/components/layout/nav-bar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEventSchema, InsertEvent } from "@shared/schema";

type CreateEventForm = Omit<InsertEvent, 'startDate' | 'endDate'> & {
  startDate: string;
  endDate: string;
};
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export default function CreateEvent() {
  const { toast } = useToast();
  const [_, setLocation] = useLocation();

  const form = useForm<CreateEventForm>({
    defaultValues: {
      title: "",
      description: "",
      startDate: "",
      endDate: "",
      location: "",
      isVirtual: false,
      maxAttendees: 0,
      imageUrl: "",
    },
    resolver: zodResolver(insertEventSchema),
  });

  const createEventMutation = useMutation({
    mutationFn: async (data: CreateEventForm) => {
      const res = await apiRequest("POST", "/api/events", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({ title: "Event created successfully" });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create event",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <div>
      <NavBar />
      
      <main className="container mx-auto px-4 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-6">
            <h1 className="text-2xl font-bold mb-6">Create New Event</h1>
            
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit((data) => createEventMutation.mutate(data))}
                className="space-y-6"
              >
                <div>
                  <Label htmlFor="title">Event Title</Label>
                  <Input {...form.register("title")} />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea {...form.register("description")} rows={4} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate">Start Date & Time</Label>
                    <Input type="datetime-local" {...form.register("startDate")} />
                  </div>
                  <div>
                    <Label htmlFor="endDate">End Date & Time</Label>
                    <Input type="datetime-local" {...form.register("endDate")} />
                  </div>
                </div>

                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input {...form.register("location")} />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="isVirtual"
                    {...form.register("isVirtual")}
                  />
                  <Label htmlFor="isVirtual">This is a virtual event</Label>
                </div>

                <div>
                  <Label htmlFor="maxAttendees">Maximum Attendees (0 for unlimited)</Label>
                  <Input
                    type="number"
                    min="0"
                    {...form.register("maxAttendees", { valueAsNumber: true })}
                  />
                </div>

                <div>
                  <Label htmlFor="imageUrl">Cover Image URL</Label>
                  <Input {...form.register("imageUrl")} />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={createEventMutation.isPending}
                >
                  {createEventMutation.isPending ? "Creating..." : "Create Event"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
