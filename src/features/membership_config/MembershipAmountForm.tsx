import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { useMembershipConfig } from "./useMembershipConfig";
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

interface MembershipAmountFormValues {
  membership_fee: number;
}

export function MembershipAmountForm() {
  const { config, isLoading, updateConfig } = useMembershipConfig();

  const {
    register,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<MembershipAmountFormValues>();

  useEffect(() => {
    if (config) {
      reset({
        membership_fee: config.membership_fee,
      });
    }
  }, [config, reset]);

  const onSubmit = (data: MembershipAmountFormValues) => {
    updateConfig.mutate({
      membership_fee: Number(data.membership_fee),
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
        <CardTitle>Membership Amount</CardTitle>
        <CardDescription>
          Set the global registration fee for new members.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="membership_fee">Registration Fee (LE)</Label>
            <Input
              id="membership_fee"
              type="number"
              step="0.01"
              placeholder="150.00"
              {...register("membership_fee", { required: true, min: 0 })}
            />
          </div>
        </CardContent>
        <CardFooter className="px-6 py-4">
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
