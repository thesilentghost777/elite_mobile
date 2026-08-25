import React from 'react';
import { OpportunitiesScreen } from './OpportunitiesScreen';

export const JobsScreen: React.FC<{ navigation: any }> = ({ navigation }) => (
  <OpportunitiesScreen navigation={navigation} mode="jobs" />
);
