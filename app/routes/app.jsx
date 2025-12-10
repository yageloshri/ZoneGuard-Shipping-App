// ייבוא רכיבים מ-Polaris
import { Frame, Navigation, AppProvider } from "@shopify/polaris";
import "@shopify/polaris/build/esm/styles.css";
import enTranslations from "@shopify/polaris/locales/en.json";
import { HomeIcon, SettingsIcon, NoteIcon } from '@shopify/polaris-icons';
import { Outlet, useLocation } from "react-router";

// הפונקציה הראשית של ה-Layout
export default function App() {
  const location = useLocation();

  // הגדרת פריטי הניווט
  const navigationMarkup = (
    <Navigation location={location.pathname}>
      <Navigation.Section
        items={[
          {
            url: '/app',
            label: 'Dashboard',
            icon: HomeIcon,
            exactMatch: true,
          },
          {
            url: '/app/rules',
            label: 'Zone Rules',
            icon: NoteIcon,
            exactMatch: false,
          },
          {
            url: '/app/settings',
            label: 'Settings',
            icon: SettingsIcon,
            exactMatch: false,
          },
        ]}
      />
    </Navigation>
  );

  return (
    <AppProvider i18n={enTranslations}>
      <Frame navigation={navigationMarkup}>
        <Outlet />
      </Frame>
    </AppProvider>
  );
}
// ה-Outlet מציג את התוכן של הראוט הנוכחי