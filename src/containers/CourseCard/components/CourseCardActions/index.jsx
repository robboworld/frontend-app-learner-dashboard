// Modifications Copyright (C) 2026 Robbo. See NOTICE at repository root.
import React from 'react';
import PropTypes from 'prop-types';

import { ActionRow } from '@openedx/paragon';

import { reduxHooks } from 'hooks';

import CourseCardActionSlot from 'plugin-slots/CourseCardActionSlot';
import SelectSessionButton from './SelectSessionButton';
import BeginCourseButton from './BeginCourseButton';
import ResumeButton from './ResumeButton';
import ViewCourseButton from './ViewCourseButton';

export const CourseCardActions = ({ cardId }) => {
  const { isEntitlement, isFulfilled } = reduxHooks.useCardEntitlementData(cardId);
  const {
    hasStarted,
  } = reduxHooks.useCardEnrollmentData(cardId);
  const { isArchived } = reduxHooks.useCardCourseRunData(cardId);
  // Same rule as the «Завершён» status chip (CourseCardStatus): a passed course or an earned
  // certificate must not offer «Начать курс».
  const { isPassing } = reduxHooks.useCardGradeData(cardId);
  const { isEarned } = reduxHooks.useCardCertificateData(cardId);
  const isCompleted = Boolean(isEarned || isPassing);

  let activeCourseButton = <BeginCourseButton cardId={cardId} />;
  if (hasStarted) {
    activeCourseButton = <ResumeButton cardId={cardId} />;
  } else if (isCompleted) {
    activeCourseButton = <ViewCourseButton cardId={cardId} />;
  }

  return (
    <ActionRow data-test-id="CourseCardActions">
      <CourseCardActionSlot cardId={cardId} />
      {isEntitlement && (isFulfilled
        ? <ViewCourseButton cardId={cardId} />
        : <SelectSessionButton cardId={cardId} />
      )}
      {(isArchived && !isEntitlement) && (
        <ViewCourseButton cardId={cardId} />
      )}
      {!(isArchived || isEntitlement) && activeCourseButton}
    </ActionRow>
  );
};
CourseCardActions.propTypes = {
  cardId: PropTypes.string.isRequired,
};

export default CourseCardActions;
