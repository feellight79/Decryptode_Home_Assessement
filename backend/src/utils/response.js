/**
 * @param {import('express').Response} res
 * @param {{ success: boolean; data?: unknown; error?: string }} result
 * @param {number} [errorStatus=400]
 */
export function sendApiResponse(res, result, errorStatus = 400) {
  if (result.success) {
    res.json({ success: true, data: result.data });
  } else {
    res.status(errorStatus).json({ success: false, error: result.error });
  }
}

/**
 * @param {import('express').Response} res
 * @param {Error} err
 * @param {string} [fallbackMessage='Internal server error']
 */
export function sendServerError(res, err, fallbackMessage = 'Internal server error') {
  res.status(500).json({
    success: false,
    error: err?.message || fallbackMessage,
  });
}
