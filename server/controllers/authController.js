import bcrypt from 'bcrypt'
import { v2 as cloudinary } from 'cloudinary'

import crypto from 'node:crypto'

import database from '../database/db.js'
import { sendToken } from '../utils/jwtToken.js'
import { sendEmail } from '../utils/sendEmail.js'
import ErrorHandler from '../middlewares/errorMiddleware.js'
import { deleteTempFiles } from '../helpers/deleteTempFiles.js'
import { catchAsyncErrors } from '../middlewares/catchAsyncError.js'
import { generateResetPasswordToken } from '../utils/generateResetPasswordToken.js'
import { generateForgotPasswordEmailTemplate } from '../utils/generateForgotPasswordEmailTemplate.js'

const isValidPassword = (password) => {
  return (
    typeof password === 'string' &&
    password.length >= 8 &&
    password.length <= 128
  )
}

export const register = catchAsyncErrors(async (req, res, next) => {
  const name = req.body.name?.trim()
  const email = req.body.email?.trim().toLowerCase()
  const { password } = req.body

  if (!name || !email || !password) {
    return next(new ErrorHandler('Veuillez remplir tous les champs', 400))
  }

  if (!isValidPassword(password)) {
    return next(
      new ErrorHandler(
        'Le mot de passe doit contenir entre 8 et 128 caractères',
        400,
      ),
    )
  }

  const isAlreadyRegistered = await database.query(
    'SELECT id FROM users WHERE email = $1',
    [email],
  )

  if (isAlreadyRegistered.rows.length > 0) {
    return next(new ErrorHandler('Cet email est déjà enregistré', 400))
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  const user = await database.query(
    'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email, role, avatar, created_at',
    [name, email, hashedPassword],
  )
  sendToken(user.rows[0], 201, 'Utilisateur enregistré', res)
})

export const login = catchAsyncErrors(async (req, res, next) => {
  const { password } = req.body
  const email = req.body.email?.trim().toLowerCase()

  if (!email || !password) {
    return next(new ErrorHandler('Veuillez remplir tous les champs', 400))
  }

  const user = await database.query(
    'SELECT id, name, email, password, role, avatar, created_at FROM users WHERE email = $1',
    [email],
  )
  if (user.rows.length === 0) {
    return next(new ErrorHandler('Identifiants invalides', 401))
  }

  const userData = user.rows[0]
  const userResponse = {
    id: userData.id,
    name: userData.name,
    email: userData.email,
    role: userData.role,
    avatar: userData.avatar,
    created_at: userData.created_at,
  }

  const isPasswordMatch = await bcrypt.compare(password, userData.password)
  if (!isPasswordMatch) {
    return next(new ErrorHandler('Identifiants invalides', 401))
  }

  sendToken(userResponse, 200, 'Connexion réussie', res)
})

export const getUser = catchAsyncErrors(async (req, res, _next) => {
  const { id, name, email, role, avatar, created_at } = req.user

  res.status(200).json({
    success: true,
    user: {
      id,
      name,
      email,
      role,
      avatar,
      created_at,
    },
  })
})

export const logout = catchAsyncErrors(async (_req, res, _next) => {
  res
    .status(200)
    .cookie('token', '', {
      expires: new Date(0),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    })
    .json({
      success: true,
      message: 'Déconnexion réussie',
    })
})

export const forgotPassword = catchAsyncErrors(async (req, res, next) => {
  const email = req.body.email?.trim().toLowerCase()
  const frontendUrl = process.env.FRONTEND_URL

  if (!frontendUrl) {
    throw new Error('FRONTEND_URL est manquant')
  }

  const userResult = await database.query(
    'SELECT id, email FROM users WHERE email = $1',
    [email],
  )

  if (userResult.rows.length === 0) {
    return next(new ErrorHandler('Utilisateur non trouvé avec cet email', 404))
  }

  const user = userResult.rows[0]
  const { hashedToken, resetTokenExpireTime, resetToken } =
    generateResetPasswordToken()

  await database.query(
    `UPDATE users
   SET reset_password_token = $1,
       reset_password_expires = $2
   WHERE email = $3`,
    [hashedToken, new Date(resetTokenExpireTime), email],
  )

  const resetPasswordUrl = `${frontendUrl}/mot-de-passe/nouveau/${resetToken}`

  const message = generateForgotPasswordEmailTemplate(resetPasswordUrl)

  try {
    await sendEmail({
      email: user.email,
      subject: 'Ecommerce - Récupération du mot de passe',
      message,
    })

    res.status(200).json({
      success: true,
      message: `Email de récupération du mot de passe envoyé à ${user.email}`,
    })
  } catch (error) {
    await database.query(
      `UPDATE users SET reset_password_token = NULL, reset_password_expires = NULL WHERE email = $1`,
      [email],
    )

    return next(
      new ErrorHandler(
        "Impossible d'envoyer l'email de récupération du mot de passe",
        500,
      ),
    )
  }
})

export const resetPassword = catchAsyncErrors(async (req, res, next) => {
  const { token } = req.params
  const { password, confirmPassword } = req.body

  if (!password || !confirmPassword) {
    return next(
      new ErrorHandler(
        'Veuillez renseigner le mot de passe et sa confirmation',
        400,
      ),
    )
  }

  if (password !== confirmPassword) {
    return next(
      new ErrorHandler(
        'Le mot de passe et sa confirmation ne correspondent pas',
        400,
      ),
    )
  }

  if (!isValidPassword(password)) {
    return next(
      new ErrorHandler(
        'Le mot de passe doit contenir entre 8 et 128 caractères',
        400,
      ),
    )
  }

  const resetPasswordToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex')

  const userResult = await database.query(
    `SELECT id
     FROM users
     WHERE reset_password_token = $1
       AND reset_password_expires > NOW()`,
    [resetPasswordToken],
  )

  if (userResult.rows.length === 0) {
    return next(
      new ErrorHandler('Token de réinitialisation invalide ou expiré', 400),
    )
  }

  const user = userResult.rows[0]

  const hashedPassword = await bcrypt.hash(password, 10)

  const updatedUser = await database.query(
    `UPDATE users
     SET password = $1,
         reset_password_token = NULL,
         reset_password_expires = NULL
     WHERE id = $2
     RETURNING id, name, email, role, avatar, created_at`,
    [hashedPassword, user.id],
  )

  sendToken(updatedUser.rows[0], 200, 'Mot de passe réinitialisé', res)
})

export const updatePassword = catchAsyncErrors(async (req, res, next) => {
  const { currentPassword, newPassword, confirmNewPassword } = req.body
  if (!currentPassword || !newPassword || !confirmNewPassword) {
    return next(
      new ErrorHandler(
        'Veuillez renseigner le mot de passe actuel, le nouveau mot de passe et sa confirmation',
        400,
      ),
    )
  }

  const isPasswordMatch = await bcrypt.compare(
    currentPassword,
    req.user.password,
  )
  if (!isPasswordMatch) {
    return next(new ErrorHandler('Mot de passe actuel incorrect', 401))
  }
  if (newPassword !== confirmNewPassword) {
    return next(
      new ErrorHandler(
        'Le nouveau mot de passe et sa confirmation ne correspondent pas',
        400,
      ),
    )
  }
  if (!isValidPassword(newPassword)) {
    return next(
      new ErrorHandler(
        'Le mot de passe doit contenir entre 8 et 128 caractères',
        400,
      ),
    )
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10)

  await database.query('UPDATE users SET password = $1 WHERE id = $2', [
    hashedPassword,
    req.user.id,
  ])

  res.status(200).json({
    success: true,
    message: 'Mot de passe mis à jour',
  })
})

export const updateProfile = catchAsyncErrors(async (req, res, next) => {
  const name = req.body.name?.trim()
  const email = req.body.email?.trim().toLowerCase()

  if (!name || !email) {
    return next(new ErrorHandler('Veuillez renseigner le nom et l’email', 400))
  }

  const avatarFile = req.files?.avatar
  if (
    avatarFile &&
    (Array.isArray(avatarFile) || !avatarFile.mimetype.startsWith('image/'))
  ) {
    return next(
      new ErrorHandler('Avatar invalide : une seule image est acceptée', 400),
    )
  }

  const existingUser = await database.query(
    'SELECT id FROM users WHERE email = $1 AND id != $2',
    [email, req.user.id],
  )
  if (existingUser.rows.length > 0) {
    return next(new ErrorHandler('Cet email est déjà utilisé', 400))
  }

  let newAvatar = null

  try {
    if (avatarFile) {
      const uploaded = await cloudinary.uploader.upload(
        avatarFile.tempFilePath,
        {
          folder: 'Ecommerce_Avatars',
          width: 150,
          crop: 'scale',
        },
      )

      newAvatar = {
        public_id: uploaded.public_id,
        url: uploaded.secure_url,
      }
    }
  } catch (error) {
    console.error(
      "Erreur lors du téléchargement de l'avatar sur Cloudinary",
      error,
    )

    return next(
      new ErrorHandler("Erreur lors du téléchargement de l'avatar", 500),
    )
  } finally {
    await deleteTempFiles(req.files)
  }

  let user
  try {
    user = await database.query(
      `UPDATE users
       SET name = $1, email = $2, avatar = COALESCE($3, avatar)
       WHERE id = $4
       RETURNING id, name, email, role, avatar, created_at`,
      [name, email, newAvatar, req.user.id],
    )
  } catch (error) {
    if (newAvatar) {
      await cloudinary.uploader.destroy(newAvatar.public_id).catch(() => {})
    }
    if (error.code === '23505') {
      return next(new ErrorHandler('Cet email est déjà utilisé', 400))
    }
    throw error
  }

  const oldPublicId = req.user.avatar?.public_id
  if (newAvatar && oldPublicId) {
    await cloudinary.uploader
      .destroy(oldPublicId)
      .catch((error) =>
        console.error("Impossible de supprimer l'ancien avatar:", error),
      )
  }

  res.status(200).json({
    success: true,
    message: 'Profil mis à jour',
    user: user.rows[0],
  })
})
