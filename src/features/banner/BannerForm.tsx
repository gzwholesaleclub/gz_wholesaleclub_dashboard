import { useEffect, useId, useState } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLabel } from "@/components/ui/field";
import { useBanner, useCreateBanner, useUpdateBanner } from "./useBanners";
 import SingleFileUpload from "@/components/SingleFileUpload";

const bannerFormSchema = z.object({
  title: z.string().min(1, "Title is required").min(2, "Title must be at least 2 characters"),
  image: z.string().min(1, "Image is required"),
  is_active: z.boolean(),
});

type BannerFormData = z.infer<typeof bannerFormSchema>;

interface BannerFormProps {
  id?: string | number;
  children: React.ReactNode;
}

export function BannerForm({ id, children }: BannerFormProps) {
  const [open, setOpen] = useState(false);
  const createBanner = useCreateBanner();
  const updateBanner = useUpdateBanner();
  const { data: banner } = useBanner(id, { enabled: !!id && open });

  const checkboxId = useId();

  const form = useForm<BannerFormData>({
    resolver: zodResolver(bannerFormSchema),
    defaultValues: {
      title: "",
      image: "",
      is_active: true,
    },
  });

  useEffect(() => {
    if (banner && !form.formState.isDirty) {
      form.reset({
        title: banner.title ?? "",
        image: banner.image ?? "",
        is_active: banner.is_active ?? true,
      });
    }
  }, [banner, form]);

  const onSubmit = (data: BannerFormData) => {
    if (id) {
      updateBanner.mutate({
        id,
        updates: data,
      });
    } else {
      createBanner.mutate(data);
    }

    setOpen(false);
    form.reset();
  };

  const handleClose = () => {
    setOpen(false);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{id ? "Edit Banner" : "Create New Banner"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <FieldLabel htmlFor="title">Title</FieldLabel>
            <Input id="title" {...form.register("title")} placeholder="Enter banner title" />
            {form.formState.errors.title && (
              <p className="text-sm text-red-600">{form.formState.errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <SingleFileUpload
              value={form.watch("image")}
              onChange={(url) => form.setValue("image", url || "", { shouldDirty: true, shouldTouch: true })}
              accept="image/*"
              label="Banner Image"
              bucket="images"
              folder="banner"
              error={form.formState.errors.image?.message}
            />
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id={checkboxId}
              checked={form.watch("is_active")}
              onCheckedChange={(checked) => {
                form.setValue("is_active", checked === true, {
                  shouldDirty: true,
                  shouldTouch: true,
                });
              }}
            />
            <FieldLabel htmlFor={checkboxId}>Active</FieldLabel>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={createBanner.isPending || updateBanner.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createBanner.isPending || updateBanner.isPending}>
              {createBanner.isPending || updateBanner.isPending
                ? "Saving..."
                : id
                  ? "Update Banner"
                  : "Create Banner"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
