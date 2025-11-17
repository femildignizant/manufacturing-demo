"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { OperatorSelector } from "@/components/operator-selector";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useBatchStore } from "@/lib/store/useBatchStore";

export default function LoginPage() {
  const router = useRouter();
  const currentOperator = useBatchStore((state) => state.currentOperator);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    if (currentOperator) {
      router.push("/dashboard");
    } else {
      setIsChecking(false);
    }
  }, [currentOperator, router]);

  if (isChecking || currentOperator) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="text-muted-foreground">Redirecting...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Manufacturing Execution System</CardTitle>
          <CardDescription>Select Operator to Continue</CardDescription>
        </CardHeader>
        <CardContent>
          <OperatorSelector />
        </CardContent>
      </Card>
    </div>
  );
}
