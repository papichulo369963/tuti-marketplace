use anchor_lang::prelude::*;

#[error_code]
pub enum EscrowError {
    #[msg("Fee is above the allowed maximum")]
    FeeTooHigh,
    #[msg("Deadlines must be positive")]
    BadDeadline,
    #[msg("Price must be greater than zero")]
    ZeroPrice,
    #[msg("Amount overflow")]
    Overflow,
    #[msg("This signer is not allowed to do this")]
    Unauthorized,
    #[msg("The order is not in the right state for this step")]
    WrongState,
    #[msg("The hand-over deadline has not passed yet")]
    DeadlineNotReached,
    #[msg("The appeal window is closed")]
    AppealWindowClosed,
    #[msg("The appeal window is still open")]
    AppealWindowOpen,
    #[msg("The appeal must be decided by a different team member")]
    SameArbiter,
    #[msg("Split amount is larger than the money held")]
    SplitTooLarge,
    #[msg("Buyer and seller must be different")]
    SameParty,
    #[msg("Account does not belong to the expected person")]
    WrongOwner,
}
