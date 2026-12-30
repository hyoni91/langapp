import BackButton from "@/components/ui/BackButton";

export const dynamic = "force-dynamic";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="bg-gray-800 px-4 py-2">
        <BackButton />
      </header>
      {children}
    </>
  );
}
