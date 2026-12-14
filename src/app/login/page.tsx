import LoginScreen from "./LoginScreen";

export default function LoginPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  return <LoginScreen searchParams={searchParams} />;
}