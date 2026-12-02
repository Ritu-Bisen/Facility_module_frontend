import { isMedicalCollegeOrDmeFacility } from './reagentIndentHelper';

function getFacilityCheckFields(user, facilityType) {
  const userFacTypeCode = (user?.facilityTypeCode || '').trim().toUpperCase();
  const userFacTypeName = (user?.facilityTypeName || user?.facilityType || '').trim().toUpperCase();
  const userRoleName = (user?.roleName || '').trim().toUpperCase();
  const reduxFacType = (facilityType || '').trim().toUpperCase();

  const localFacType = (userFacTypeCode || userFacTypeName || localStorage.getItem('facilityType') || '').trim().toUpperCase();
  const localFacTypeCode = (localStorage.getItem('facilityTypeCode') || '').trim().toUpperCase();
  const localFacTypeId = String(user?.facilityTypeId || user?.facilityTypeID || localStorage.getItem('facilityTypeId') || localStorage.getItem('facilitytypeid') || '').trim();
  const localRoleName = (userRoleName || localStorage.getItem('roleName') || '').trim().toUpperCase();

  return {
    userFacTypeCode,
    userFacTypeName,
    userRoleName,
    reduxFacType,
    localFacType,
    localFacTypeCode,
    localFacTypeId,
    localRoleName
  };
}

export function isPhcFacility(user, facilityType = '') {
  const {
    userFacTypeCode,
    userFacTypeName,
    userRoleName,
    reduxFacType,
    localFacType,
    localFacTypeCode,
    localFacTypeId,
    localRoleName
  } = getFacilityCheckFields(user, facilityType);

  return (
    userFacTypeCode === 'PHC' ||
    localFacTypeCode === 'PHC' ||
    localFacType === 'PHC' ||
    reduxFacType === 'PHC' ||
    localFacTypeId === '358' ||
    String(user?.facilityTypeId || '') === '358' ||
    String(user?.facilityTypeID || '') === '358' ||
    /\bPHC\b/i.test(userFacTypeCode) ||
    /\bPHC\b/i.test(localFacTypeCode) ||
    /\bPHC\b/i.test(localFacType) ||
    /\bPHC\b/i.test(reduxFacType) ||
    /\bPHC\b/i.test(userFacTypeName) ||
    /\bPHC\b/i.test(userRoleName) ||
    /\bPHC\b/i.test(localRoleName) ||
    (userFacTypeName.includes('PRIMARY HEALTH') && !userFacTypeName.includes('URBAN')) ||
    (localFacType.includes('PRIMARY HEALTH') && !localFacType.includes('URBAN'))
  );
}

export function isDhFacility(user, facilityType = '') {
  if (isMedicalCollegeOrDmeFacility(user)) {
    return false;
  }

  const {
    userFacTypeCode,
    userFacTypeName,
    userRoleName,
    reduxFacType,
    localFacType,
    localFacTypeCode,
    localFacTypeId,
    localRoleName
  } = getFacilityCheckFields(user, facilityType);

  const isAyush =
    userRoleName.includes('AYUSH') ||
    localRoleName.includes('AYUSH') ||
    userFacTypeName.includes('AYUSH') ||
    localFacType.includes('AYUSH');

  if (isAyush) {
    return false;
  }

  return (
    userFacTypeCode === 'DH' ||
    localFacTypeCode === 'DH' ||
    localFacType === 'DH' ||
    reduxFacType === 'DH' ||
    localFacTypeId === '352' ||
    String(user?.facilityTypeId || '') === '352' ||
    String(user?.facilityTypeID || '') === '352' ||
    /\bDH\b/i.test(userFacTypeCode) ||
    /\bDH\b/i.test(localFacTypeCode) ||
    /\bDH\b/i.test(localFacType) ||
    /\bDH\b/i.test(reduxFacType) ||
    /\bDH\b/i.test(userFacTypeName) ||
    /\bDH\b/i.test(userRoleName) ||
    /\bDH\b/i.test(localRoleName) ||
    userFacTypeName.includes('DISTRICT HOSPITAL') ||
    localFacType.includes('DISTRICT HOSPITAL') ||
    userRoleName.includes('DISTRICT HOSPITAL') ||
    localRoleName.includes('DISTRICT HOSPITAL')
  );
}

export function isPhcOrDhFacility(user, facilityType = '') {
  if (user?.emailId?.toLowerCase() === 'admink@gnail.com') {
    return false;
  }
  const { userFacTypeCode, userFacTypeName, userRoleName, localFacType, localFacTypeId, localRoleName } =
    getFacilityCheckFields(user, facilityType);
  const isCmho =
    userRoleName.includes('CMHO') ||
    localRoleName.includes('CMHO') ||
    userFacTypeCode.includes('CMHO') ||
    localFacType.includes('CMHO') ||
    userFacTypeName.includes('CHIEF MEDICAL') ||
    localFacTypeId === '353';
  if (isCmho) {
    return false;
  }
  return isPhcFacility(user, facilityType) || isDhFacility(user, facilityType);
}
