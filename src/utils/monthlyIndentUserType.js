export const MONTHLY_INDENT_USER_TYPE_KEY = 'monthlyIndentUserType';

const DHS_FACILITY_TYPE_IDS = new Set([
  '352', '353', '354', '355', '356', '357', '358', '365', '367',
  '369', '370', '372', '375', '377', '379', '381', '382', '383',
  '384', '385', '386', '387', '388', '391', '392'
]);

const DHS_FACILITY_TYPE_CODES = new Set([
  'DH', 'CMHO', 'FRU CHC', 'CS', 'PHC', 'FRU PHC', 'CHC', 'CH',
  'DHS', 'UPHC', 'MMU', 'MCH', 'JSS', 'SHC', 'HH', 'UHWC', 'HWC',
  'SHRC', 'SDS NTEP', '100BED', 'CGSACS', 'UCHC', '220B'
]);

/**
 * Determines whether the logged-in user falls under 'DHS', 'DME', 'AYUSH', or 'OTHER'
 * using hodId first (2 = DHS, 3 = DME, 7 = AYUSH), with facilityTypeId/code/role fallbacks.
 */
export function resolveMonthlyIndentUserType(user) {
  const rawHodId =
    user?.hodId ??
    user?.hodid ??
    localStorage.getItem('hodId') ??
    localStorage.getItem('hodid');

  if (rawHodId !== null && rawHodId !== undefined && String(rawHodId).trim() !== '') {
    const hodNum = Number(rawHodId);
    if (hodNum === 2) return 'DHS';
    if (hodNum === 3) return 'DME';
    if (hodNum === 7) return 'AYUSH';
    if (Number.isFinite(hodNum)) return 'OTHER';
  }

  const facTypeId = String(
    user?.facilityTypeId ??
      user?.facilitytypeid ??
      user?.facilityTypeID ??
      localStorage.getItem('facilityTypeId') ??
      localStorage.getItem('facilitytypeid') ??
      ''
  ).trim();

  const facTypeCode = String(
    user?.facilityTypeCode ||
      user?.facilityType ||
      localStorage.getItem('facilityTypeCode') ||
      localStorage.getItem('facilityType') ||
      ''
  )
    .trim()
    .toUpperCase();

  const facTypeName = String(
    user?.facilityTypeName || localStorage.getItem('facilityTypeName') || ''
  )
    .trim()
    .toUpperCase();

  const roleName = String(user?.roleName || localStorage.getItem('roleName') || '')
    .trim()
    .toUpperCase();

  if (
    facTypeId === '364' ||
    facTypeId === '378' ||
    facTypeCode.includes('DME') ||
    facTypeName.includes('DME') ||
    facTypeName.includes('MEDICAL COLLEGE') ||
    roleName === 'MC FACILITY' ||
    roleName.includes('DME') ||
    roleName.includes('MEDICAL COLLEGE')
  ) {
    return 'DME';
  }

  if (
    facTypeId === '371' ||
    facTypeCode.includes('AYUSH') ||
    facTypeName.includes('AYUSH') ||
    roleName.includes('AYUSH')
  ) {
    return 'AYUSH';
  }

  if (
    DHS_FACILITY_TYPE_IDS.has(facTypeId) ||
    DHS_FACILITY_TYPE_CODES.has(facTypeCode) ||
    facTypeName.includes('DHS')
  ) {
    return 'DHS';
  }

  return 'OTHER';
}

/**
 * Checks the login user's Monthly Indent department type and saves it to localStorage.
 */
export function syncMonthlyIndentUserType(user) {
  const userType = resolveMonthlyIndentUserType(user);
  localStorage.setItem(MONTHLY_INDENT_USER_TYPE_KEY, userType);
  return userType;
}
