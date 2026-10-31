"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getMe } from "./apiClient";

/** Every protected page uses this instead of re-deriving its own redirect-on-401 check. */
export function useAuthGuard() {
  const router = useRouter();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["me"],
    queryFn: getMe,
    retry: false,
  });

  useEffect(() => {
    if (isError) {
      router.replace("/login");
    }
  }, [isError, router]);

  return { user: data?.user, isReady: !isLoading && !isError };
}
