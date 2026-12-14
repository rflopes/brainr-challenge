import { Navigate, Route, Routes, useParams } from "react-router";

import { useNavigationQuery } from "@/app/navigation/navigation";
import { screenPath } from "@/app/navigation/screenPath";
import { ScreenPage } from "@/sdui/page/ScreenPage";

interface ScreenMessageProps {
  title: string;
}

function FirstScreenRedirect() {
  const [firstScreen] = useNavigationQuery();
  if (!firstScreen) {
    return <ScreenMessage title="No Screens available" />;
  }
  return <Navigate to={screenPath(firstScreen.id)} replace />;
}

function ScreenRoute() {
  const { screenId = "" } = useParams();
  const navigation = useNavigationQuery();
  if (!navigation.some((screen) => screen.id === screenId)) {
    return <ScreenNotFound />;
  }
  return <ScreenPage screenId={screenId} />;
}

function ScreenMessage({ title }: ScreenMessageProps) {
  return (
    <section className="card">
      <h2>{title}</h2>
    </section>
  );
}

function ScreenNotFound() {
  return <ScreenMessage title="Screen not found" />;
}

export function ScreenRoutes() {
  return (
    <Routes>
      <Route index element={<FirstScreenRedirect />} />
      <Route path=":screenId" element={<ScreenRoute />} />
      <Route path="*" element={<ScreenNotFound />} />
    </Routes>
  );
}
