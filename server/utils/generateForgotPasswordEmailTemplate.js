export const generateForgotPasswordEmailTemplate = (resetPasswordUrl) => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px; background-color: #000; color: #fff;">
      <h2 style="color: #fff; text-align: center;">Réinitialisation du mot de passe</h2>
      <p style="font-size: 16px; color: #ccc;">Cher Client,</p>
      <p style="font-size: 16px; color: #ccc;">
        Vous avez demandé à réinitialiser votre mot de passe. Veuillez cliquer sur le bouton ci-dessous pour continuer:
      </p>
      <div style="text-align: center; margin: 20px 0;">
        <a href="${resetPasswordUrl}" style="display: inline-block; font-size: 16px; font-weight: bold; color: #000; text-decoration: none; padding: 12px 20px; border: 1px solid #fff; border-radius: 5px; background-color: #fff;">
          Réinitialiser le mot de passe
        </a>
      </div>
      <p style="font-size: 16px; color: #ccc;">
        Si vous n'êtes pas à l'origine de cette demande, veuillez ignorer cet email. Le lien expirera dans 15 minutes.
      </p>
      <p style="font-size: 16px; color: #ccc;">
        Si le bouton ne fonctionne pas, copiez et collez le lien suivant dans votre navigateur:
      </p>
      <p style="font-size: 16px; color: #fff; word-wrap: break-word;">${resetPasswordUrl}</p>
      <footer style="margin-top: 20px; text-align: center; font-size: 14px; color: #666;">
        <p>Merci,<br>L'équipe E-commerce</p>
        <p style="font-size: 12px; color: #444;">
          Ceci est un message automatique. Merci de ne pas répondre à cet email.
        </p>
      </footer>
    </div>
  `
}
