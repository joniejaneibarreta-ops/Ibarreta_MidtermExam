import { Stack } from "expo-router";
import { CDProvider } from "../context/CDContext";

export default function Layout() {
  return (
    <CDProvider>
      <Stack />
    </CDProvider>
  );
}
