import React, { useState } from "react"
import LoginForm from "../components/LoginForm"
import SignUpForm from "../components/SignUpForm"
const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true)
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-500 to-pink-500 p-4">
      <div className="w-full max-w-md">
        <h2 className="text-center text-3xl font-extrabold text-white mb-8">
          {isLogin ? "Sign in to swipe" : "Create a swipe account"}
        </h2>
        <div className="bg-white rounded-lg p-8 shadow-xl">
          {isLogin ? <LoginForm /> : <SignUpForm />}
          <div className="mt-8 text-center">
            <p className="text-sm to-gray-600">
              {isLogin ? "New to swipe" : "Already have an account"}
            </p>
            <button
              className="mt-2 text-red-400 hover:text-red-800 font-medium transition-colors duration-300"
              onClick={() => setIsLogin((prev) => !prev)}
            >
              {isLogin ? "Create a new account" : "Sign in to your account"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AuthPage
