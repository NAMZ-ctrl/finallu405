import { Metadata } from "next";
import { Button } from "@/components/ui/button";
import Link from "next/link";
const metadata: Metadata = {
  title: "unauthorized access",
};

export default function Unauthorized() {
  return (
    <>
      <div>
        <h1>Unautorized access</h1>
        <p>you do not have permission to access this page</p>
        <Button asChild>
          <Link href={"/"}>Return Home</Link>
        </Button>
      </div>
    </>
  );
}
