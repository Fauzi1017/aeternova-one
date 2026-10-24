import { SiteHeader } from "../../../components/common";
import { ProjectDashboard } from "../../../components/project-dashboard";
export const metadata = {
  title: "My Projects",
  robots: { index: false, follow: false },
};
export default function Projects() {
  return (
    <>
      <SiteHeader />
      <div className="content-page">
        <span className="eyebrow">YOUR IDEAS, CONNECTED</span>
        <h1>My solar designs.</h1>
        <p>
          A space for your saved projects. Continue exploring where you left
          off.
        </p>
        <ProjectDashboard />
      </div>
    </>
  );
}
