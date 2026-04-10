import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { useMembershipCoupon, type MembershipCoupon } from "./useMembershipCoupon";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Checkbox } from "../../components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Field, FieldLabel, FieldDescription, FieldError, FieldContent } from "../../components/ui/field";
import { Loader2, Save } from "lucide-react";

export function MembershipCouponForm() {
  const { coupon, isLoading, updateCoupon, isUpdating } = useMembershipCoupon();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<Partial<MembershipCoupon>>({
    defaultValues: {
      promo_code: "",
      promo_max_usage: 100,
      promo_is_active: true,
    },
  });

  useEffect(() => {
    if (coupon) {
      reset({
        promo_code: coupon.promo_code,
        promo_max_usage: coupon.promo_max_usage,
        promo_is_active: coupon.promo_is_active,
      });
    }
  }, [coupon, reset]);

  const onSubmit = (data: Partial<MembershipCoupon>) => {
    updateCoupon(data);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Card className="">
      <CardHeader>
        <CardTitle>Membership Coupon Management</CardTitle>
        <CardDescription>
          Settings for the registration membership coupon.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Field>
              <FieldLabel htmlFor="promo_code">Coupon Code</FieldLabel>
              <FieldContent>
                <Input
                  id="promo_code"
                  placeholder="WELCOME100"
                  {...register("promo_code")}
                />
                <FieldDescription>
                  The code users enter during registration.
                </FieldDescription>
                <FieldError errors={[errors.promo_code]} />
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel htmlFor="promo_max_usage">Max Usage</FieldLabel>
              <FieldContent>
                <Input
                  id="promo_max_usage"
                  type="number"
                  {...register("promo_max_usage", { valueAsNumber: true })}
                />
                <FieldDescription>
                  Total number of registrations allowed.
                </FieldDescription>
                <FieldError errors={[errors.promo_max_usage]} />
              </FieldContent>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4 p-4 border rounded-lg bg-muted/50">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Current Usage</p>
              <p className="text-2xl font-bold">{coupon?.promo_current_usage || 0}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Remaining</p>
              <p className="text-2xl font-bold">
                {Math.max(0, (coupon?.promo_max_usage || 0) - (coupon?.promo_current_usage || 0))}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 py-2">
            <Checkbox
              id="promo_is_active"
              checked={watch("promo_is_active") ?? false}
              onCheckedChange={(checked) => setValue("promo_is_active", checked === true)}
            />
            <div className="grid gap-1.5 leading-none">
              <FieldLabel htmlFor="promo_is_active" className="text-sm font-medium">
                Active Status
              </FieldLabel>
              <p className="text-sm text-muted-foreground">
                Enable or disable this coupon completely.
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={isUpdating}>
              {isUpdating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Settings
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
