import { useHashRoute } from './hooks/useHashRoute';
import { LivesProvider } from './hooks/useLives';
import { ProgressProvider } from './hooks/useProgress';
import HomePage from './pages/HomePage';
import LessonPage from './pages/LessonPage';
import SummaryPage from './pages/SummaryPage';
import TrophyToast from './components/organisms/TrophyToast';

function Router() {
  const { route, navigate } = useHashRoute();
  switch (route.name) {
    case 'lesson':
      //Keying the lesson by level and index remounts it, which resets the stopwatch and the selected option.
      return (
        <LessonPage
          key={`${route.levelId}-${route.lesson}`}
          levelId={route.levelId}
          lesson={route.lesson}
          navigate={navigate}
        />
      );
    case 'summary':
      return <SummaryPage levelId={route.levelId} navigate={navigate} />;
    default:
      return <HomePage navigate={navigate} />;
  }
}

export default function App() {
  return (
    <ProgressProvider>
      <LivesProvider>
        <Router />
        <TrophyToast />
      </LivesProvider>
    </ProgressProvider>
  );
}
