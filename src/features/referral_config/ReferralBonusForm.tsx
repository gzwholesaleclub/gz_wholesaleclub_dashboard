import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { useReferralConfig } from "./useReferralConfig";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

interface ReferralBonusFormValues {
  referral_bonus_points: number;
}

export function ReferralBonusForm() {
  const { config, isLoading, updateConfig } = useReferralConfig();

  const {
    register,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<ReferralBonusFormValues>();

  useEffect(() => {
    if (config) {
      reset({
        referral_bonus_points: config.referral_bonus_points,
      });
    }
  }, [config, reset]);

  const onSubmit = (data: ReferralBonusFormValues) => {
    updateConfig.mutate({
      referral_bonus_points: Number(data.referral_bonus_points),
    });
  };

  if (isLoading) {
    return (
      <Card className="flex items-center justify-center py-10">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Referral Bonus</CardTitle>
        <CardDescription>
          Set the number of points rewarded to users for successful referrals.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="referral_bonus_points">Referral Bonus (Points)</Label>
            <Input
              id="referral_bonus_points"
              type="number"
              placeholder="500"
              {...register("referral_bonus_points", { required: true, min: 0 })}
            />
          </div>
        </CardContent>
        <CardFooter className="px-6 py-4 border-t">
          <Button 
            type="submit" 
            disabled={!isDirty || updateConfig.isPending}
          >
            {updateConfig.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
