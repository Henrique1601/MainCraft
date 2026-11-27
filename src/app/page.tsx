import ShowcaseClient from "@/components/ShowcaseClient";
import { getAllProjects } from "@/lib/github-sync";

export default async function Home() {
  const projects = await getAllProjects();
  return <ShowcaseClient projects={projects} />;
}
