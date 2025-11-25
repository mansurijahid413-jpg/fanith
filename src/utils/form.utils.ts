import * as Yup from 'yup';

// Validation schema for Sign Up
export const signUpValidationSchema = Yup.object().shape(
  {
    fullName: Yup.string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(50, 'Full name must not exceed 50 characters')
      .required('Full name is required'),

    // Either email or phone number is required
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

    dateOfBirth: Yup.string()
      .required('Date of birth is required')
      .test('is-valid-date', 'Please enter a valid date', value => {
        if (!value) return false;
        // Check for yyyy-mm-dd format
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        return dateRegex.test(value);
      })
      .test('is-18-years-old', 'You must be at least 18 years old', value => {
        if (!value) return false;
        // Parse yyyy-mm-dd
        const [year, month, day] = value.split('-').map(Number);
        const birthDate = new Date(year, month - 1, day);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (
          monthDiff < 0 ||
          (monthDiff === 0 && today.getDate() < birthDate.getDate())
        ) {
          age--;
        }
        return age >= 18;
      }),

    userName: Yup.string()
      .trim()
      .min(3, 'Username must be at least 3 characters')
      .max(20, 'Username must not exceed 20 characters')
      .matches(
        /^[a-zA-Z0-9_]+$/,
        'Username can only contain letters, numbers, and underscores',
      )
      .required('Username is required'),
  },
  [['email', 'phoneNumber']],
);

// Initial values
export const signUpInitialValues = {
  fullName: '',
  email: '',
  phoneNumber: '',
  countryCode: '+91',
  dateOfBirth: '',
  userName: '',
};

// Validation schema for Login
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
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

// Login initial values
export const loginInitialValues = {
  identifier: '',
  password: '',
};
