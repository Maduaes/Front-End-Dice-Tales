import { useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { KeyRound, ShieldCheck } from "lucide-react"
import Input from "@/shared/forms/Input"
import { ProfilePic } from "@/shared/ProfilePic"
import { confirmPasswordReset } from "@/services/usersService"
import styles from "./ResetPassword.module.scss"

const ResetPassword = () => {
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token") || ""
  const [password, setPassword] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [error, setError] = useState("")
  const [complete, setComplete] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const normalizedPassword = password.trim()
  const passwordIsValid = normalizedPassword.length >= 8 && normalizedPassword.length <= 50
    && /\p{Ll}/u.test(normalizedPassword) && /\p{Lu}/u.test(normalizedPassword)
    && /\p{N}/u.test(normalizedPassword)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError("")
    if (!token) {
      setError("This password reset link is missing its token. Request a new link from your profile.")
      return
    }
    if (!passwordIsValid) {
      setError("Use 8 to 50 characters, including an uppercase letter, a lowercase letter, and a number.")
      return
    }
    if (password !== confirmation) {
      setError("Passwords do not match.")
      return
    }

    setSubmitting(true)
    try {
      await confirmPasswordReset(token, normalizedPassword)
      setComplete(true)
    } catch (requestError) {
      const detail = requestError.response?.data?.detail
      if (detail === "Log out before changing your password") {
        setError("Your session is still active. Reload this page and Dice Tales will sign you out before the password change.")
      } else if (requestError.response?.status === 422) {
        setError("Use 8 to 50 characters, including an uppercase letter, a lowercase letter, and a number.")
      } else {
        setError("This link is invalid, expired, or already used. Request a new one from your profile.")
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleChange = (name, value) => {
    if (name === "password") setPassword(value)
    if (name === "confirmation") setConfirmation(value)
  }

  return (
    <main className={styles.main}>
      <section className={styles.card} aria-labelledby="reset-title">
        <div className={styles.brand}>
          <ProfilePic justIcon size="50px" />
        </div>
        <div className={styles.icon} aria-hidden="true">
          {complete ? <ShieldCheck size={25} /> : <KeyRound size={25} />}
        </div>
        {complete ? (
          <div className={styles.content}>
            <h1 id="reset-title">Password updated</h1>
            <p>Your Dice Tales password has been changed. You can sign in with your new password.</p>
            <Link className={styles.button} to="/login">Go to login</Link>
          </div>
        ) : (
          <div className={styles.content}>
            <h1 id="reset-title">Choose a new password</h1>
            <p>This private link expires after one hour and can only be used once.</p>
            <form onSubmit={handleSubmit} className={styles.form}>
              <Input
                label="New password"
                name="password"
                type="password"
                placeholder="8–50 characters, upper/lowercase and a number"
                value={password}
                handleChange={handleChange}
                margin={10}
              />
              <Input
                label="Confirm new password"
                name="confirmation"
                type="password"
                placeholder="Enter the password again"
                value={confirmation}
                handleChange={handleChange}
                margin={10}
              />
              {error && <p className={styles.error} role="alert">{error}</p>}
              <button className={styles.button} type="submit" disabled={submitting}>
                {submitting ? "Updating…" : "Update password"}
              </button>
            </form>
          </div>
        )}
      </section>
    </main>
  )
}

export default ResetPassword
