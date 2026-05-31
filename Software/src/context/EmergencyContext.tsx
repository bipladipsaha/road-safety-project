import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type { ReactNode } from 'react';
import { MOCK_LOCATION, MOCK_RIDER } from '../data/mockData';

// Types
export type Severity = 'None' | 'Low' | 'Medium' | 'Critical';
export type RiderResponse = 'Normal' | 'No Response' | 'Cancelled' | 'Manual SOS';
export type CaseStatus = 'SOS_SENT' | 'RESOLVED' | 'FALSE_ALERT';

export interface TimelineEvent {
  event: string;
  time: Date;
}

export interface EmergencyCase {
  active: boolean;
  accidentId: string | null;
  riderName: string;
  severity: Severity;
  impactLevel: string;
  fallDetected: boolean;
  noMovement: boolean;
  riderResponse: RiderResponse;
  latitude: number;
  longitude: number;
  accidentTime: Date | null;
  goldenHourStart: Date | null;
  familyAlerted: boolean;
  hospitalAlerted: boolean;
  policeAlerted: boolean;
  patrolAssigned: boolean;
  ambulanceDispatched: boolean;
  helpersNotified: boolean;
  medicalProfileSent: boolean;
  caseStatus: CaseStatus | null;
  timeline: TimelineEvent[];
}

export interface RiderState {
  helmetWorn: boolean;
  alcoholSafe: boolean;
  deviceConnected: boolean;
  gpsActive: boolean;
  batteryLevel: number;
  rideActive: boolean;
  ignitionStatus: 'LOCKED' | 'UNLOCKED';
}

interface State {
  emergencyCase: EmergencyCase;
  riderState: RiderState;
}

// Initial State
const initialState: State = {
  emergencyCase: {
    active: false,
    accidentId: null,
    riderName: MOCK_RIDER.name,
    severity: 'None',
    impactLevel: 'None',
    fallDetected: false,
    noMovement: false,
    riderResponse: 'Normal',
    latitude: MOCK_LOCATION.lat,
    longitude: MOCK_LOCATION.lng,
    accidentTime: null,
    goldenHourStart: null,
    familyAlerted: false,
    hospitalAlerted: false,
    policeAlerted: false,
    patrolAssigned: false,
    ambulanceDispatched: false,
    helpersNotified: false,
    medicalProfileSent: false,
    caseStatus: null,
    timeline: [],
  },
  riderState: {
    helmetWorn: false,
    alcoholSafe: true,
    deviceConnected: true,
    gpsActive: true,
    batteryLevel: 87,
    rideActive: false,
    ignitionStatus: 'LOCKED',
  },
};

// Actions
type Action =
  | { type: 'UPDATE_RIDER_STATE'; payload: Partial<RiderState> }
  | { type: 'TRIGGER_SOS'; payload: Partial<EmergencyCase> }
  | { type: 'RESOLVE_CASE'; payload: CaseStatus }
  | { type: 'ADD_TIMELINE_EVENT'; payload: TimelineEvent }
  | { type: 'UPDATE_EMERGENCY_CASE'; payload: Partial<EmergencyCase> };

// Reducer
function emergencyReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'UPDATE_RIDER_STATE':
      return {
        ...state,
        riderState: { ...state.riderState, ...action.payload },
      };
    case 'TRIGGER_SOS':
      return {
        ...state,
        emergencyCase: {
          ...state.emergencyCase,
          active: true,
          accidentId: `ACC-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
          accidentTime: new Date(),
          goldenHourStart: new Date(),
          familyAlerted: true,
          hospitalAlerted: true,
          policeAlerted: true,
          helpersNotified: true,
          medicalProfileSent: true,
          caseStatus: 'SOS_SENT',
          timeline: [{ event: 'SOS Sent', time: new Date() }],
          ...action.payload,
        },
      };
    case 'UPDATE_EMERGENCY_CASE':
      return {
        ...state,
        emergencyCase: { ...state.emergencyCase, ...action.payload },
      };
    case 'RESOLVE_CASE':
      return {
        ...state,
        emergencyCase: {
          ...state.emergencyCase,
          active: false,
          caseStatus: action.payload,
          timeline: [...state.emergencyCase.timeline, { event: `Case ${action.payload === 'RESOLVED' ? 'Resolved' : 'Marked False Alert'}`, time: new Date() }],
        },
      };
    case 'ADD_TIMELINE_EVENT':
      return {
        ...state,
        emergencyCase: {
          ...state.emergencyCase,
          timeline: [...state.emergencyCase.timeline, action.payload],
        },
      };
    default:
      return state;
  }
}

// Context
const EmergencyContext = createContext<{
  state: State;
  dispatch: React.Dispatch<Action>;
} | undefined>(undefined);

export const EmergencyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(emergencyReducer, initialState);

  // Ignition Logic Effect
  useEffect(() => {
    const { helmetWorn, alcoholSafe, deviceConnected } = state.riderState;
    if (helmetWorn && alcoholSafe && deviceConnected) {
      if (state.riderState.ignitionStatus !== 'UNLOCKED') {
        // We do not auto-unlock, the user has to click Unlock. But we can track if it CAN be unlocked.
        // Actually, the requirements say "Only unlock if ... otherwise show locked state".
        // The actual unlock happens on button click. But if conditions fail, it should auto-lock.
      }
    } else {
      if (state.riderState.ignitionStatus === 'UNLOCKED') {
        dispatch({ type: 'UPDATE_RIDER_STATE', payload: { ignitionStatus: 'LOCKED', rideActive: false } });
      }
    }
  }, [state.riderState.helmetWorn, state.riderState.alcoholSafe, state.riderState.deviceConnected]);

  return (
    <EmergencyContext.Provider value={{ state, dispatch }}>
      {children}
    </EmergencyContext.Provider>
  );
};

export const useEmergency = () => {
  const context = useContext(EmergencyContext);
  if (!context) {
    throw new Error('useEmergency must be used within an EmergencyProvider');
  }
  return context;
};
