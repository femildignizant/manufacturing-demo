"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useBatchStore } from "@/lib/store/useBatchStore";
import type { Operator } from "@/lib/types";

const operators = [
  { id: "OP-001", name: "John Smith" },
  { id: "OP-002", name: "Maria Garcia" },
  { id: "OP-003", name: "Admin User" },
];

const roleOptions = [
  { value: "operator", label: "Operator" },
  { value: "viewer", label: "Viewer" },
];

export function OperatorSelector() {
  const router = useRouter();
  // Use separate selectors to avoid creating new objects on every render
  const setOperator = useBatchStore((state) => state.setOperator);
  const currentOperator = useBatchStore((state) => state.currentOperator);
  const [selectedOperatorId, setSelectedOperatorId] = useState<string>("");
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [isRedirecting, setIsRedirecting] = useState(false);
  const hasRedirected = useRef(false);

  // Auto-redirect if operator is already logged in
  useEffect(() => {
    if (currentOperator && !hasRedirected.current) {
      hasRedirected.current = true;
      setIsRedirecting(true);
      router.push("/dashboard");
    }
  }, [currentOperator, router]);

  const handleContinue = () => {
    if (!(selectedOperatorId && selectedRole)) {
      return;
    }

    // Validate that selectedRole is a valid Operator role
    if (selectedRole !== "operator" && selectedRole !== "viewer") {
      return;
    }

    const selectedOperatorData = operators.find(
      (op) => op.id === selectedOperatorId
    );

    if (!selectedOperatorData) {
      return;
    }

    const operator: Operator = {
      id: selectedOperatorId,
      name: selectedOperatorData.name,
      role: selectedRole as Operator["role"],
    };

    setOperator(operator);
    toast.success(`Logged in as ${operator.name} (${operator.role})`);
    setIsRedirecting(true);
    router.push("/dashboard");
  };

  const isContinueDisabled = !(selectedOperatorId && selectedRole);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label
          className="font-medium text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          htmlFor="operator-select"
        >
          Operator
        </label>
        <Select
          onValueChange={setSelectedOperatorId}
          value={selectedOperatorId}
        >
          <SelectTrigger aria-label="Select operator" id="operator-select">
            <SelectValue placeholder="Select an operator" />
          </SelectTrigger>
          <SelectContent>
            {operators.map((operator) => (
              <SelectItem key={operator.id} value={operator.id}>
                {operator.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label
          className="font-medium text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          htmlFor="role-select"
        >
          Role
        </label>
        <Select onValueChange={setSelectedRole} value={selectedRole}>
          <SelectTrigger aria-label="Select role" id="role-select">
            <SelectValue placeholder="Select a role" />
          </SelectTrigger>
          <SelectContent>
            {roleOptions.map((role) => (
              <SelectItem key={role.value} value={role.value}>
                {role.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button
        className="w-full"
        disabled={isContinueDisabled || isRedirecting}
        onClick={handleContinue}
      >
        {isRedirecting ? "Redirecting..." : "Continue"}
      </Button>
    </div>
  );
}
