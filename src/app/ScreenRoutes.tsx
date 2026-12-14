import type { ComponentType } from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router';
import { useNavigationQuery } from '@/api/navigation';
import { screenPath } from '@/app/screenPath';
import { QualityInspectionForm } from '@/features/quality-inspection/QualityInspectionForm';
import { ScreenPage } from '@/sdui/page/ScreenPage';
import { ownValue } from '@/utils/ownValue';

const HAND_WRITTEN_SCREENS: Record<string, ComponentType> = {
  'quality-inspection': QualityInspectionForm,
};

function FirstScreenRedirect() {
  const [firstScreen] = useNavigationQuery();
  if (!firstScreen) return <ScreenMessage title="No Screens available" />;
  return <Navigate to={screenPath(firstScreen.id)} replace />;
}

function ScreenRoute() {
  const { screenId = '' } = useParams();
  const navigation = useNavigationQuery();
  if (!navigation.some((screen) => screen.id === screenId)) return <ScreenNotFound />;

  const HandWrittenScreen = ownValue(HAND_WRITTEN_SCREENS, screenId);
  return HandWrittenScreen ? <HandWrittenScreen /> : <ScreenPage screenId={screenId} />;
}

interface ScreenMessageProps {
  title: string;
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
      <Route path="screens/:screenId" element={<ScreenRoute />} />
      <Route path="*" element={<ScreenNotFound />} />
    </Routes>
  );
}
