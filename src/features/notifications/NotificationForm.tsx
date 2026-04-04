import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateNotification } from "./useNotifications";
import { useCustomers } from "@/features/customer/useCustomers";
import { Checkbox } from "@/components/ui/checkbox";
import SingleFileUpload from "@/components/SingleFileUpload";

const notificationFormSchema = z.object({
  message: z.string().min(1, "Message is required"),
  message_fr: z.string().min(1, "Message is required"),
  user_id: z.string().optional().nullable(),
  send_to_all: z.boolean(),
  image: z.string().optional().nullable(),
});

type NotificationFormData = z.infer<typeof notificationFormSchema>;

interface NotificationFormProps {
  children: React.ReactNode;
}

export function NotificationForm({ children }: NotificationFormProps) {
  const [open, setOpen] = useState(false);
  const createNotification = useCreateNotification();
  const { data: customers } = useCustomers(); // fetch customers for dropdown

  const form = useForm<NotificationFormData>({
    resolver: zodResolver(notificationFormSchema),
    defaultValues: {
      message: "",
      message_fr: "",
      user_id: "",
      send_to_all: false,
      image: "",
    },
  });

  const onSubmit = (data: NotificationFormData) => {
    createNotification.mutate({
      message: data.message,
      message_fr: data.message_fr,
      event: "admin_announcement", // or any default event from the accepted enum
      user_id: data.send_to_all ? null : (data.user_id || null),
      image: data.image || null,
      is_read: false,
    });

    setOpen(false);
    form.reset();
  };

  const handleClose = () => {
    setOpen(false);
    form.reset();
  };

  const sendToAll = form.watch("send_to_all");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create Custom Notification</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <FieldLabel htmlFor="message">Message (English)</FieldLabel>
            <Input
              id="message"
              {...form.register("message")}
              placeholder="Enter notification message"
            />
            {form.formState.errors.message && (
              <p className="text-xs text-red-600">
                {form.formState.errors.message.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <FieldLabel htmlFor="message_fr">Message (French)</FieldLabel>
            <Input
              id="message_fr"
              {...form.register("message_fr")}
              placeholder="Entrez le message de notification"
            />
            {form.formState.errors.message_fr && (
              <p className="text-xs text-red-600">
                {form.formState.errors.message_fr.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <SingleFileUpload
              value={form.watch("image")}
              onChange={(url) => form.setValue("image", url || "", { shouldValidate: true })}
              accept="image/*"
              label="Notification Image (Optional)"
              bucket="images"
              folder="notifications"
              error={form.formState.errors.image?.message}
            />
          </div>

          <div className="flex items-center gap-2 mt-2">
            <Checkbox
              id="send_to_all"
              checked={sendToAll}
              onCheckedChange={(checked) => {
                form.setValue("send_to_all", checked === true, {
                  shouldDirty: true,
                  shouldTouch: true,
                });
                if (checked) {
                  form.setValue("user_id", "");
                }
              }}
            />
            <FieldLabel htmlFor="send_to_all">Send to all users</FieldLabel>
          </div>

          {!sendToAll && (
            <div className="space-y-2">
              <FieldLabel htmlFor="user_id">Select User (Optional)</FieldLabel>
              <Select
                value={form.watch("user_id") || undefined}
                onValueChange={(value) => form.setValue("user_id", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select user..." />
                </SelectTrigger>
                <SelectContent className="max-h-[200px] sm:max-h-[300px]">
                  {customers?.data?.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.full_name || customer.email || "Unknown User"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.user_id && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.user_id.message}
                </p>
              )}
            </div>
          )}

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={createNotification.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createNotification.isPending}>
              {createNotification.isPending ? "Sending..." : "Send Notification"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
