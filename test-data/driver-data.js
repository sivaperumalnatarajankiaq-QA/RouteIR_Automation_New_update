const validDriver = {
    fullLegalName: 'RouteIQ Automation Driver',
    mobileNumber: '9000000001',
    emergencyContact: '9000000002',
    dateOfBirth: '10/05/1992',
    aadhaar: '234567890123',
    licenceNumber: 'MH0420190012345',
    licenceExpiry: '15/08/2030',
    licenceClass: 'LCV',
    terminal: 'Bhiwandi Central Hub',
    corridor: 'Thane',
    shift: 'Morning'
};

const invalidData = {
    blankName: '',
    spacesName: '     ',
    numericName: '12345',
    symbolName: '@#$%',
    commaName: 'Tharun, Aravind, Arrivu',
    longName: 'A'.repeat(150),
    shortMobile: '987654321',
    longMobile: '98765012345',
    alphaMobile: '98765abc@#',
    invalidMobile: '0000000000',
    duplicateMobile: '9876501234',
    spacedDuplicateMobile: '98765 01234',
    sameEmergency: '9876501234',
    underAgeDob: (() => {
        const d = new Date();
        d.setFullYear(d.getFullYear() - 18);
        d.setDate(d.getDate() + 1);
        return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    })(),
    futureDob: '01/01/2028',
    invalidAadhaar: '12345678',
    alphaAadhaar: 'ABCD12345678',
    shortLicence: '12',
    symbolLicence: '@@##',
    expiredLicence: '20/12/2026',
    malformedExpiry: '15/08/202030'
};

module.exports = { validDriver, invalidData };
