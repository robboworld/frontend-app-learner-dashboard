import { MockUseState } from 'testUtils';
import track from 'tracking';
import {
  apiHooks,
  reduxHooks,
  utilHooks,
} from 'hooks';

import * as hooks from './reasons';

jest.mock('hooks', () => ({
  apiHooks: {
    useSendUnenrollReason: jest.fn(),
    useUnenrollFromCourse: jest.fn((...args) => ({ unenrollFromCourse: args })),
  },
  reduxHooks: {
    useCardEntitlementData: jest.fn(),
    useTrackCourseEvent: jest.fn(),
  },
  utilHooks: {
    useValueCallback: jest.fn((cb, prereqs) => ({ useValueCallback: { cb, prereqs } })),
  },
}));

const state = new MockUseState(hooks);
const testValue = 'test-value';
const unenrollFromCourse = jest.fn((...args) => ({ unenrollFromCourse: args }));
const sendReason = jest.fn();
const trackCourseEvent = jest.fn((e) => ({ courseEvent: e }));
apiHooks.useSendUnenrollReason.mockReturnValue(sendReason);
apiHooks.useUnenrollFromCourse.mockReturnValue(unenrollFromCourse);
reduxHooks.useTrackCourseEvent.mockReturnValue(trackCourseEvent);
let out;

const cardId = 'test-card-id';
const loadHook = (isEntitlement = false) => {
  reduxHooks.useCardEntitlementData.mockReturnValue({ isEntitlement });
  out = hooks.useUnenrollReasons({ cardId });
};

describe('UnenrollConfirmModal reasons hooks', () => {
  describe('state fields', () => {
    state.testGetter(state.keys.isSkipped);
    state.testGetter(state.keys.isSubmitted);
    state.testGetter(state.keys.selectedReason);
  });
  describe('useUnenrollReasons', () => {
    beforeEach(() => {
      jest.clearAllMocks();
      state.mock();
      loadHook();
    });
    afterEach(() => {
      state.restore();
    });
    describe('behavior', () => {
      describe('state fields', () => {
        it('initializes selectedReason with null', () => {
          state.expectInitializedWith(state.keys.selectedReason, null);
        });
        it('initializes isSkipped with false', () => {
          state.expectInitializedWith(state.keys.isSkipped, false);
        });
        it('initializes isSubmitted with false', () => {
          state.expectInitializedWith(state.keys.isSubmitted, false);
        });
      });
      describe('useTrackCourseEvent inititalization', () => {
        it('passes the selected reason', () => {
          state.mockVal(state.keys.selectedReason, testValue);
          loadHook(true);
          expect(reduxHooks.useTrackCourseEvent).toHaveBeenCalledWith(
            track.engagement.unenrollReason,
            cardId,
            testValue,
            true, // isEntitlement
          );
        });
      });
      it('initializes card entitlement data with cardId', () => {
        expect(reduxHooks.useCardEntitlementData).toHaveBeenCalledWith(cardId);
      });
      it('initializes the survey answer request with cardId', () => {
        expect(apiHooks.useSendUnenrollReason).toHaveBeenCalledWith(cardId);
      });
      it('initializes unenerollFromCourse event with cardId', () => {
        expect(apiHooks.useUnenrollFromCourse).toHaveBeenCalledWith(cardId);
      });
    });
    describe('output', () => {
      describe('hasReason', () => {
        it.each([testValue, 'custom'])('returns true if an option is selected: %s', (reason) => {
          state.mockVal(state.keys.selectedReason, reason);
          loadHook();
          expect(out.hasReason).toEqual(true);
        });
        it('returns false if no option is selected', () => {
          state.mockVal(state.keys.selectedReason, null);
          loadHook();
          expect(out.hasReason).toEqual(false);
        });
      });
      describe('handleClear method', () => {
        it('resets selected and submitted reasons and isSkipped', () => {
          out.handleClear();
          expect(state.setState.selectedReason).toHaveBeenCalledWith(null);
          expect(state.setState.isSkipped).toHaveBeenCalledWith(false);
          expect(state.setState.isSubmitted).toHaveBeenCalledWith(false);
        });
      });
      test('handleSkip sets isSkipped and isSubmitted, and unenrolls w/out a reason', () => {
        out.handleSkip();
        expect(state.setState.isSkipped).toHaveBeenCalledWith(true);
        expect(sendReason).not.toHaveBeenCalled();
        expect(unenrollFromCourse).toHaveBeenCalledWith();
      });
      describe('handleSubmit', () => {
        it('tracks reason event, sends the answer and calls unenroll action', () => {
          state.mockVal(state.keys.selectedReason, testValue);
          loadHook();
          expect(trackCourseEvent).not.toHaveBeenCalled();
          const event = { test: 'event' };
          out.handleSubmit(event);
          expect(trackCourseEvent).toHaveBeenCalledWith(event);
          expect(sendReason).toHaveBeenCalledWith(testValue);
          expect(unenrollFromCourse).toHaveBeenCalledWith();
        });
      });
      test('isSkipped returns state value', () => {
        state.mockVal(state.keys.isSkipped, testValue);
        loadHook();
        expect(out.isSkipped).toEqual(testValue);
      });
      test('isSubmitted returns state value', () => {
        state.mockVal(state.keys.isSubmitted, testValue);
        loadHook();
        expect(out.isSubmitted).toEqual(testValue);
      });
      test('selectedOption returns valueCallback for setSelectedReason', () => {
        expect(out.selectOption).toEqual(
          utilHooks.useValueCallback(state.setState.selectedReason),
        );
      });
    });
  });
});
