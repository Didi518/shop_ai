import crypto from 'node:crypto'

export const generateResetPasswordToken = () => {
  const resetToken = crypto.randomBytes(20).toString('hex')

  const hashedToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex')

  const resetTokenExpireTime = Date.now() + 15 * 60 * 1000

  return { resetToken, hashedToken, resetTokenExpireTime }
}
