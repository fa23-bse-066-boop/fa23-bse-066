import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
,
  standalone: false
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  loading = false;
  showPassword = false;
  showConfirmPassword = false;

  departments = [
    'Executive',
    'Finance',
    'Operations',
    'HR',
    'IT',
    'Legal',
    'Marketing',
    'Sales',
    'Other'
  ];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    if (this.authService.isLoggedIn) this.redirectUser();

    this.registerForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, this.phoneValidator]],
      department: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  onSubmit(): void {
    if (this.registerForm.invalid || this.loading) return;
    this.loading = true;

    const formValue = { ...this.registerForm.value };
    delete formValue.confirmPassword;

    this.authService.register(formValue).subscribe({
      next: () => {
        this.toastr.success('Registration successful! Welcome aboard!');
        this.redirectUser();
      },
      error: (err) => {
        this.toastr.error(err.error?.message || 'Registration failed. Please try again.');
        this.loading = false;
      }
    });
  }

  private redirectUser(): void {
    const role = this.authService.currentUser?.role;
    if (role === 'admin' || role === 'superadmin') {
      this.router.navigate(['/admin/dashboard']);
    } else {
      this.router.navigate(['/user/dashboard']);
    }
  }

  private phoneValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const phoneRegex = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
    return phoneRegex.test(control.value) ? null : { invalidPhone: true };
  }

  private passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  get name()             { return this.registerForm.get('name')!; }
  get email()            { return this.registerForm.get('email')!; }
  get phone()            { return this.registerForm.get('phone')!; }
  get department()       { return this.registerForm.get('department')!; }
  get password()         { return this.registerForm.get('password')!; }
  get confirmPassword()  { return this.registerForm.get('confirmPassword')!; }
  get passwordsMismatch() { return this.registerForm.hasError('passwordMismatch'); }
}
