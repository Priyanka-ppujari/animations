"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

// Shows "Account" when a session cookie is valid, otherwise "Sign in".
export function AccountLink() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((response) => response.json() as Promise<{ user: unknown }>)
      .then((data) => {
        if (active) setSignedIn(Boolean(data.user));
      })
      .catch(() => {
        if (active) setSignedIn(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Link href={signedIn ? "/account" : "/login"} className="transition-colors hover:text-white">
      {signedIn ? "Account" : "Sign in"}
    </Link>
  );
}
