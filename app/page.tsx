import ClassicHome from "./ClassicHome";
import AppLayout from "@/components/AppLayout";
import { filteredPosts } from "@/lib/content";
import AppNavBar from "@/components/AppNavBar";
import Studio from "./home-new/Studio";
import "../studio/studio.css";

export const metadata = {
  other: {
    "follow.it-verification-code": "aYHmMlGswgxauPT7REPs",
  },
};

export default function HomePage() {
  const posts = filteredPosts.slice(0, 10).map(({ title, date, slug }) => ({
    title,
    date,
    slug,
  }));
  return (
    <Studio posts={posts} nav={<AppNavBar />}>
      <AppLayout>
        <ClassicHome />
      </AppLayout>
    </Studio>
  );
}
