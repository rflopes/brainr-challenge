import type { ComponentType } from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router';
import { useNavigationQuery } from '@/api/navigation';
import { ProductionOrderForm } from '@/features/production-order/ProductionOrderForm';
import { QualityInspectionForm } from '@/features/quality-inspection/QualityInspectionForm';
import { screenPath } from '@/app/screenPath';

const ENTRY_FORMS: Record<string, ComponentType> = {
  'production-order': ProductionOrderForm,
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
  const EntryForm = Object.hasOwn(ENTRY_FORMS, screenId) ? ENTRY_FORMS[screenId] : undefined;

  if (!EntryForm || !navigation.some((screen) => screen.id === screenId)) {
    return <ScreenNotFound />;
  }
  return <EntryForm />;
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
