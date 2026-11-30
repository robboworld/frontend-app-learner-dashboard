import React from 'react';

import {
  apiHooks,
  reduxHooks,
  utilHooks,
} from 'hooks';
import { StrictDict } from 'utils';
import track from 'tracking';

import * as module from './reasons';

export const state = StrictDict({
  isSkipped: (val) => React.useState(val), // eslint-disable-line
  selectedReason: (val) => React.useState(val), // eslint-disable-line
  isSubmitted: (val) => React.useState(val), //eslint-disable-line
});

export const useUnenrollReasons = ({
  cardId,
}) => {
  // The selected option element from the menu
  const [selectedReason, setSelectedReason] = module.state.selectedReason(null);

  // Did the user choose to skip selecting a reason?
  const [isSkipped, setIsSkipped] = module.state.isSkipped(false);
  // Did the user submit an unenrollment reason
  const [isSubmitted, setIsSubmitted] = module.state.isSubmitted(false);

  const { isEntitlement } = reduxHooks.useCardEntitlementData(cardId);

  // Robbo: only the option is sent and saved, «Other» has no text of its own.
  const hasReason = selectedReason !== null;

  const handleTrackReasons = reduxHooks.useTrackCourseEvent(
    track.engagement.unenrollReason,
    cardId,
    selectedReason,
    isEntitlement,
  );

  const sendReason = apiHooks.useSendUnenrollReason(cardId);
  const unenrollFromCourse = apiHooks.useUnenrollFromCourse(cardId);

  const handleClear = () => {
    setSelectedReason(null);
    setIsSkipped(false);
    setIsSubmitted(false);
  };

  const handleSkip = () => {
    setIsSkipped(true);
    unenrollFromCourse();
  };

  const handleSubmit = (e) => {
    handleTrackReasons(e);
    sendReason(selectedReason);
    setIsSubmitted(true);
    unenrollFromCourse();
  };

  const handleSelectOption = utilHooks.useValueCallback(setSelectedReason);

  return {
    handleClear,
    handleSkip,
    handleSubmit,
    hasReason,
    isSkipped,
    isSubmitted,
    selectOption: handleSelectOption,
  };
};
