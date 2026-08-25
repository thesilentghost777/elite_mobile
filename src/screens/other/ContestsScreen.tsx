import React from 'react';
import { OpportunitiesScreen } from './OpportunitiesScreen';

export const ContestsScreen: React.FC<{ navigation: any }> = ({ navigation }) => (
  <OpportunitiesScreen navigation={navigation} mode="funding" />
);
