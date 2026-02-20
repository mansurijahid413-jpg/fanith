import * as Yup from 'yup';

export const signUpValidationSchema = Yup.object().shape(
  {
    fullName: Yup.string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(50, 'Full name must not exceed 50 characters')
      .required('Full name is required'),

    email: Yup.string()
      .email('Please enter a valid email')
      .when('phoneNumber', {
        is: (phoneNumber: string) => !phoneNumber || phoneNumber.length === 0,
        then: schema => schema.required('Email or phone number is required'),
        otherwise: schema => schema.notRequired(),
      }),

    phoneNumber: Yup.string()
      .matches(/^[0-9]{10}$/, 'Phone number must be 10 digits')
      .when('email', {
        is: (email: string) => !email || email.length === 0,
        then: schema => schema.required('Email or phone number is required'),
        otherwise: schema => schema.notRequired(),
      }),

    countryCode: Yup.string().default('+91'),

    // dateOfBirth: Yup.string()
    //   .required('Date of birth is required')
    //   .test('is-valid-date', 'Please enter a valid date', value => {
    //     if (!value) return false;
    //     const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    //     return dateRegex.test(value);
    //   })
    //   .test('is-old-enough', 'You must be at least 13 years old', value => {
    //     if (!value) return false;
    //     const dob = new Date(value);
    //     const today = new Date();
    //     const minDate = new Date(
    //       today.getFullYear() - 13,
    //       today.getMonth(),
    //       today.getDate(),
    //     );
    //     return dob <= minDate;
    //   }),

    userName: Yup.string()
      .trim()
      .min(3, 'Username must be at least 3 characters')
      .max(20, 'Username must not exceed 20 characters')
      .matches(
        /^[a-zA-Z0-9_]+$/,
        'Username can only contain letters, numbers, and underscores',
      )
      .required('Username is required'),

    referralCode: Yup.string()
      .trim()
      .max(20, 'Referral code must not exceed 20 characters')
      .optional(),
  },
  [['email', 'phoneNumber']],
);

export const signUpInitialValues = {
  fullName: '',
  email: '',
  phoneNumber: '',
  countryCode: '+91',
  dateOfBirth: '',
  userName: '',
  referralCode: '',
};

export const loginValidationSchema = Yup.object().shape({
  identifier: Yup.string()
    .required('Email, phone number, or username is required')
    .test(
      'is-valid-identifier',
      'Please enter a valid email, 10-digit phone number, or username',
      value => {
        if (!value) return false;

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailRegex.test(value)) return true;

        const phoneRegex = /^[0-9]{10}$/;
        if (phoneRegex.test(value)) return true;

        const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
        if (usernameRegex.test(value)) return true;

        return false;
      },
    ),

  password: Yup.string()
    .min(6, 'Password must be at least 8 characters')
    .required('Password is required'),
});

export const loginInitialValues = {
  identifier: '',
  password: '',
  countryCode: '+91',
};

// Login with OTP (email or phone)
export const loginOtpValidationSchema = Yup.object().shape(
  {
    email: Yup.string()
      .email('Please enter a valid email')
      .when('phoneNumber', {
        is: (phoneNumber: string) => !phoneNumber || phoneNumber.length === 0,
        then: schema => schema.required('Email or phone number is required'),
        otherwise: schema => schema.notRequired(),
      }),

    phoneNumber: Yup.string()
      .matches(/^[0-9]{10}$/, 'Phone number must be 10 digits')
      .when('email', {
        is: (email: string) => !email || email.length === 0,
        then: schema => schema.required('Email or phone number is required'),
        otherwise: schema => schema.notRequired(),
      }),

    countryCode: Yup.string().default('+91'),
  },
  [['email', 'phoneNumber']],
);

export const loginOtpInitialValues = {
  email: '',
  phoneNumber: '',
  countryCode: '+91',
};
