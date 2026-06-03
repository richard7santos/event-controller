import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppProvider } from './src/context/AppContext';
import StackNavigation from './src/navigation/stackNavigation';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProvider>
        <StackNavigation />
      </AppProvider>
    </GestureHandlerRootView>
  );
}
