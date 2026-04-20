export default defineEventHandler(async (event) => {
  return await getCurrentAuthUser(event)
})
